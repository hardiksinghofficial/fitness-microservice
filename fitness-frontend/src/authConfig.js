const KEYCLOAK_URL = import.meta.env.VITE_KEYCLOAK_URL || 'http://localhost:8087';
const KEYCLOAK_REALM = import.meta.env.VITE_KEYCLOAK_REALM || 'fitness-oauth2';

export const authConfig = {
  clientId: 'oauth2-pkce-client',
  authorizationEndpoint: `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/auth`,
  tokenEndpoint: `${KEYCLOAK_URL}/realms/${KEYCLOAK_REALM}/protocol/openid-connect/token`,
  redirectUri: import.meta.env.VITE_REDIRECT_URI || window.location.origin,
  scope: 'openid profile email offline_access',
  onRefreshTokenExpire: (event) => event.logIn(),
};
