const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, DeleteCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME;

exports.handler = async (event) => {
  try {
    const taskId = event.pathParameters && event.pathParameters.id;
    if (!taskId) return response(400, { error: "taskId is required in the path" });

    await ddb.send(new DeleteCommand({ TableName: TABLE_NAME, Key: { taskId } }));
    return response(200, { message: "Task deleted", taskId });
  } catch (err) {
    console.error(err);
    return response(500, { error: "Could not delete task" });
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
