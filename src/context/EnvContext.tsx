export const inMaintenance = import.meta.env.VITE_MAINTENANCE_MODE == "true";
export const isDevelopment = import.meta.env.VITE_ENVIRONMENT == "Development";

export const baseURL = isDevelopment ? import.meta.env.VITE_BACKEND_URL_DEVELOPMENT : import.meta.env.VITE_BACKEND_URL_PRODUCTION;

export const cognitoDomain = import.meta.env.VITE_COGNITO_DOMAIN;
export const cognitoClientID = import.meta.env.VITE_COGNITO_CLIENT_ID;
export const cognitoRedirectURL = import.meta.env.VITE_COGNITO_REDIRECT_URL;
