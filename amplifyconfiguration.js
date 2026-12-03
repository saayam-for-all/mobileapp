const amplifyConfig = {
  Auth: {
    Cognito: {
      region: "auth.us-east-1",
      userPoolId: "us-east-1_hzvIMnDNi",
      userPoolClientId: "433qjfh10rhfb201cav0pdb8mk",
      loginWith: {
        email: true,
      },
      signUpVerificationMethod: "code",
      userAttributes: {
        email: {
          required: true,
        },
      },
    },
  },
};

export default amplifyConfig;
