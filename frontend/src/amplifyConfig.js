import { Amplify } from "aws-amplify";

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: "ap-south-1_F504Tjm3J",
      userPoolClientId: "8gt1jlo3esr6249dppsnp7hmn",
    },
  },
});