const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME;

exports.handler = async () => {
  try {
    // Scan is fine here since this is a small, single-user task list.
    // For a larger multi-user app you'd add a userId partition key and Query instead.
    const data = await ddb.send(new ScanCommand({ TableName: TABLE_NAME }));
    const tasks = (data.Items || []).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
    return response(200, tasks);
  } catch (err) {
    console.error(err);
    return response(500, { error: "Could not fetch tasks" });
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
