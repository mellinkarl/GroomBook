import { Amplify } from 'aws-amplify';

Amplify.configure({
    Auth: {
        Cognito: {
            userPoolId: import.meta.env.VITE_COG_USER_POOL_ID,
            userPoolClientId: import.meta.env.VITE_COG_APP_CLIENT_ID,
            loginWith: { email: false, username: true}
        }
    }
})