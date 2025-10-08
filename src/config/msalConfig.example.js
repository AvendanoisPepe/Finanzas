// EJEMPLO DE CONFIGURACIÓN MSAL
// Copia este archivo como msalConfig.js y completa los valores

export const msalConfig = {
	auth: {
		// 👇 REEMPLAZA CON TU CLIENT ID de Azure AD
		clientId: "12345678-1234-1234-1234-123456789012", 
		
		// Para Atento, usa la autoridad específica del tenant
		authority: "https://login.microsoftonline.com/common", // o tu tenant específico
		
		// URL de redirección después del login
		redirectUri: window.location.origin, // http://localhost:3000 en desarrollo
		
		// URL de redirección después del logout
		postLogoutRedirectUri: window.location.origin,
	},
	cache: {
		cacheLocation: "localStorage", // Donde guardar los tokens
		storeAuthStateInCookie: false, // Usar localStorage en lugar de cookies
	},
}

// Permisos que necesitamos para acceder a SharePoint/OneDrive
export const loginRequest = {
	scopes: [
		"User.Read",               // Información básica del usuario
		"Files.Read",              // Leer archivos del usuario
		"Files.Read.All",          // Leer todos los archivos que el usuario puede acceder
		"Sites.Read.All",          // Leer sitios de SharePoint
		"https://graph.microsoft.com/Sites.Read.All", // Acceso específico a SharePoint
	],
}

// Endpoints de Microsoft Graph
export const graphConfig = {
	graphMeEndpoint: "https://graph.microsoft.com/v1.0/me",
	graphSharePointEndpoint: "https://graph.microsoft.com/v1.0",
}

/* 
PASOS PARA CONFIGURAR:

1. Ve a Azure Portal: https://portal.azure.com
2. Azure Active Directory > App registrations > New registration
3. Nombre: "WT Claro SWAT SharePoint"
4. Account types: "Accounts in this organizational directory only"
5. Redirect URI: SPA (Single-page application) - http://localhost:3000
6. Después de crear, ve a "API permissions"
7. Add permission > Microsoft Graph > Delegated permissions
8. Agrega los permisos listados arriba en loginRequest.scopes
9. Grant admin consent
10. Copia el "Application (client) ID" y ponlo en clientId arriba
11. Guarda este archivo como msalConfig.js (sin .example)
*/