// Configuración para Microsoft Authentication Library (MSAL)
export const msalConfig = {
	auth: {
		clientId: "your-client-id-here", // Hay que registrar la app en Azure AD
		authority: "https://login.microsoftonline.com/common",
		redirectUri: window.location.origin,
		postLogoutRedirectUri: window.location.origin,
	},
	cache: {
		cacheLocation: "localStorage", // Configurar el almacenamiento del token
		storeAuthStateInCookie: false,
	},
}

// Permisos que necesitamos para acceder a SharePoint/OneDrive
export const loginRequest = {
	scopes: [
		"User.Read",
		"Files.Read",
		"Files.Read.All",
		"Sites.Read.All",
		"https://graph.microsoft.com/Sites.Read.All",
	],
}

export const graphConfig = {
	graphMeEndpoint: "https://graph.microsoft.com/v1.0/me",
	graphSharePointEndpoint: "https://graph.microsoft.com/v1.0",
}