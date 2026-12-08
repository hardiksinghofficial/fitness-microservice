import { createRoot } from 'react-dom/client';
import { AuthProvider } from 'react-oauth2-code-pkce';
import { Provider } from 'react-redux';
import App from './App.jsx';
import { store } from './store/store';
import { authConfig } from './authConfig';

createRoot(document.getElementById('root')).render(
  <AuthProvider authConfig={authConfig} loadingComponent={<div>Loading...</div>}>
    <Provider store={store}>
      <App />
    </Provider>
  </AuthProvider>
);
