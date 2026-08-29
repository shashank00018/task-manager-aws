const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, UpdateCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const ddb = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.TABLE_NAME;

exports.handler = async (event) => {
  try {
    const taskId = event.pathParameters && event.pathParameters.id;
    if (!taskId) return response(400, { error: "taskId is required in the path" });

    const body = JSON.parse(event.body || "{}");
    const allowedFields = ["title", "description", "priority", "status"];
    const updateFields = [];
    const expressionValues = {};
    const expressionNames = {};

    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updateFields.push(`#${key} = :${key}`);
        expressionNames[`#${key}`] = key;
        expressionValues[`:${key}`] = body[key];
      }
    }

    if (updateFields.length === 0) {
      return response(400, { error: "No valid fields to update" });
    }

    const result = await ddb.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { taskId },
        UpdateExpression: `SET ${updateFields.join(", ")}`,
        ExpressionAttributeNames: expressionNames,
        ExpressionAttributeValues: expressionValues,
        ReturnValues: "ALL_NEW",
      })
    );

    return response(200, result.Attributes);
  } catch (err) {
    console.error(err);
    return response(500, { error: "Could not update task" });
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
