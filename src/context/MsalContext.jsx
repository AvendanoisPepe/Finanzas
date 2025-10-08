import React, { createContext, useContext } from 'react'
import { PublicClientApplication } from '@azure/msal-browser'
import { MsalProvider } from '@azure/msal-react'
import { msalConfig } from '../config/msalConfig'

// Crear instancia de MSAL
export const msalInstance = new PublicClientApplication(msalConfig)

// Contexto personalizado para MSAL
const MsalContext = createContext()

export const useMsal = () => {
	const context = useContext(MsalContext)
	if (!context) {
		throw new Error('useMsal debe usarse dentro de un MsalContextProvider')
	}
	return context
}

export const MsalContextProvider = ({ children }) => {
	return (
		<MsalProvider instance={msalInstance}>
			<MsalContext.Provider value={{ msalInstance }}>
				{children}
			</MsalContext.Provider>
		</MsalContext.Provider>
	)
}