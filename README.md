# Task Manager — 3-Tier AWS Deployment Guide

Stack: **React (Amplify)** → **API Gateway** → **Lambda** → **DynamoDB**

This guide assumes zero prior AWS experience. Follow it top to bottom.
Total time: a few hours spread across the 6-day window — do Steps 1–5 (backend) first,
get them fully working with `curl`/Postman, *then* move to the frontend.

---

## Step 0 — Prerequisites

- Create a free-tier AWS account at https://aws.amazon.com if you don't have one.
- Create a GitHub account and a new **public** repository, e.g. `task-manager-aws`.
- Install Node.js 18+ locally (needed for the frontend build).
- Log into the **AWS Console** and set your region in the top-right corner
  (pick one close to you, e.g. `ap-south-1` for Mumbai) — **use the same region
  for every resource below.**

**Create an IAM user (don't work as root):**
1. Go to **IAM → Users → Create user**.
2. Name it e.g. `task-manager-admin`, check "Provide user access to the AWS Management Console."
3. Attach policy **AdministratorAccess** for now (fine for a personal free-tier learning
   account; in production you'd scope this down).
4. Log out of root, log back in as this IAM user for everything below.

---

## Step 1 — Create the DynamoDB table

1. Go to **DynamoDB → Tables → Create table**.
2. Table name: `Tasks`
3. Partition key: `taskId` — type **String**
4. Leave sort key empty (we don't need one — each task is looked up directly by its ID).
5. Table settings: choose **Default settings** (on-demand capacity — free tier friendly).
6. Click **Create table**.

**Why this key design:** every task is fetched, updated, or deleted by its own unique
`taskId`, so a simple partition key gives O(1) lookups for those operations. Listing
"all tasks" uses a Scan since this is a small single-user app — that's a deliberate,
explainable trade-off (see the "Problem Solving" notes at the bottom).

---

## Step 2 — Create the Lambda functions

You have 4 functions to create: `createTask`, `getTasks`, `updateTask`, `deleteTask`.
The code for all four is already written for you in `backend/src/`.

Repeat this for each of the 4 files:

1. Go to **Lambda → Functions → Create function**.
2. Choose **Author from scratch**.
3. Function name: e.g. `taskManager-createTask` (match the file name).
4. Runtime: **Node.js 20.x**.
5. Click **Create function**.
6. In the **Code** tab, delete the default code and paste in the matching file's contents
   (`createTask.js`, `getTasks.js`, `updateTask.js`, or `deleteTask.js`).
7. Click **Deploy**.
8. Go to **Configuration → Environment variables → Edit → Add environment variable**:
   - Key: `TABLE_NAME`  Value: `Tasks`
9. Because these functions use the AWS SDK v3 (`@aws-sdk/client-dynamodb`,
   `@aws-sdk/lib-dynamodb`), and that SDK is **already built into the Node.js 20
   Lambda runtime**, you don't need to upload a zip with `node_modules` — pasting the
   code directly in the console works fine.

Do this 4 times (one per function).

---

## Step 3 — Give Lambda permission to talk to DynamoDB

Each Lambda function gets an auto-created execution role (e.g. `taskManager-createTask-role-xxxx`).
By default it can only write logs — it can't touch DynamoDB yet. Fix that:

1. Go to **IAM → Roles**, find one of your 4 Lambda roles.
2. Click **Add permissions → Create inline policy**.
3. Switch to the JSON tab and paste:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:PutItem",
        "dynamodb:GetItem",
        "dynamodb:Scan",
        "dynamodb:Query",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem"
      ],
      "Resource": "arn:aws:dynamodb:YOUR_REGION:YOUR_ACCOUNT_ID:table/Tasks"
    }
  ]
}
```

4. Replace `YOUR_REGION` and `YOUR_ACCOUNT_ID` (find the ARN by opening the `Tasks`
   table → **Overview** — it shows the full ARN you can copy directly).
5. Name the policy `TasksTableAccess` and save.
6. **Repeat for all 4 Lambda roles.**

This is the "thoughtful IAM" piece you'll be asked to explain — each function can only
read/write this one table, nothing else.

---

## Step 4 — Build the API Gateway

1. Go to **API Gateway → Create API → HTTP API → Build**.
2. Name it `task-manager-api`.
3. Skip adding integrations here — click **Next** through, then **Create**.
4. Once created, go to **Routes → Create**, and add these 4 routes, attaching each to
   its Lambda:

   | Method | Path            | Integration           |
   |--------|-----------------|------------------------|
   | GET    | `/tasks`        | `taskManager-getTasks`    |
   | POST   | `/tasks`        | `taskManager-createTask`  |
   | PUT    | `/tasks/{id}`   | `taskManager-updateTask`  |
   | DELETE | `/tasks/{id}`   | `taskManager-deleteTask`  |

   For each route: **Create route → enter method + path → Attach integration → Create
   new Lambda integration → select the function**.

5. Go to **CORS** in the left menu, click **Configure**, and set:
   - Access-Control-Allow-Origin: `*`
   - Access-Control-Allow-Methods: `GET, POST, PUT, DELETE, OPTIONS`
   - Access-Control-Allow-Headers: `Content-Type`
   - Save.
6. Go to **Stages** — there's a default `$default` stage that auto-deploys. Copy the
   **Invoke URL** at the top (looks like `https://abc123.execute-api.ap-south-1.amazonaws.com`).
   **This is your live API URL** — save it, you'll need it for the frontend.

**Test it before moving on.** In a terminal:
```bash
curl -X POST https://YOUR_INVOKE_URL/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Test task","priority":"high"}'

curl https://YOUR_INVOKE_URL/tasks
```
If you get JSON back, your entire backend (API Gateway → Lambda → DynamoDB) works.
Don't move to the frontend until this succeeds.

---

## Step 5 — Push code to GitHub

```bash
cd task-manager-aws
git init
git add .
git commit -m "Initial commit: Task Manager backend + frontend"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/task-manager-aws.git
git push -u origin main
```

---

## Step 6 — Run the frontend locally first (sanity check)

```bash
cd frontend
npm install
cp .env.example .env
# edit .env and paste your real API Gateway Invoke URL into VITE_API_URL
npm run dev
```
Open the local URL it prints and confirm Add/View/Complete/Delete all work against
your live API before deploying.

---

## Step 7 — Deploy the frontend on AWS Amplify

1. Go to **AWS Amplify → Host a web app**.
2. Choose **GitHub**, authorize AWS to access your repo, select `task-manager-aws`
   and branch `main`.
3. Amplify auto-detects it's a Vite app. Since the app lives in `frontend/`, edit the
   build settings (Amplify usually detects this too, but confirm):

```yaml
version: 1
applications:
  - appRoot: frontend
    frontend:
      phases:
        preBuild:
          commands:
            - npm install
        build:
          commands:
            - npm run build
      artifacts:
        baseDirectory: dist
        files:
          - '**/*'
      cache:
        paths:
          - node_modules/**/*
```

4. Under **Environment variables**, add:
   - Key: `VITE_API_URL`  Value: your API Gateway Invoke URL (no trailing slash)
5. Click **Save and deploy**. Amplify will build and give you a live URL like
   `https://main.xxxxxxxxx.amplifyapp.com` — this is your **Live URL** for submission.

---

## Step 8 — Verify the full flow on the live URL

Open the Amplify URL, add a task, refresh the page, confirm it's still there, mark it
complete, delete it, and check the pending/completed counts update correctly.

---

## Presentation prep — quick talking points

- **Amplify**: hosts and builds the static React frontend from GitHub on every push;
  handles CDN distribution and HTTPS automatically.
- **API Gateway**: the public HTTPS front door; routes each HTTP request to the right
  Lambda without you managing a server.
- **Lambda**: stateless functions that run only when invoked — no server to patch or
  pay for while idle, which is why it was preferred over EC2 here.
- **DynamoDB**: NoSQL key-value store; chosen `taskId` as partition key since every
  read/write in this app targets one task directly.
- **Request trace** (for the code walkthrough): browser click → `api.js` fetch call →
  API Gateway route match → Lambda handler → DynamoDB command → JSON response back up
  the same chain → React re-renders from `loadTasks()`.
- **Likely "biggest challenge" candidates**: CORS errors between Amplify's domain and
  API Gateway (fixed by the CORS config in Step 4), or IAM permission errors on first
  Lambda invocation (fixed by Step 3) — both are common, real, and good honest answers.
