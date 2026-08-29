const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");
const { randomUUID } = require("crypto");

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME;

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { title, description, priority } = body;

    if (!title || !title.trim()) {
      return response(400, { error: "Title is required" });
    }

    const task = {
      taskId: randomUUID(),
      title: title.trim(),
      description: description ? description.trim() : "",
      priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
      status: "pending", // pending | completed
      createdAt: new Date().toISOString(),
    };

    await ddb.send(new PutCommand({ TableName: TABLE_NAME, Item: task }));
    return response(201, task);
  } catch (err) {
    console.error(err);
    return response(500, { error: "Could not create task" });
  }
};

function response(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "OPTIONS,POST,GET,PUT,DELETE",
    },
    body: JSON.stringify(body),
  };
}
