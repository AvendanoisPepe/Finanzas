import { msalInstance } from '../context/MsalContext'
import { loginRequest } from '../config/msalConfig'

class SharePointService {
	/**
	 * Obtiene un token de acceso válido
	 */
	async getAccessToken() {
		try {
			const account = msalInstance.getActiveAccount()
			if (!account) {
				throw new Error('No hay usuario autenticado')
			}

			const response = await msalInstance.acquireTokenSilent({
				...loginRequest,
				account: account,
			})

			return response.accessToken
		} catch (error) {
			console.error('Error obteniendo token:', error)
			// Si falla el token silencioso, intentar con popup
			try {
				const response = await msalInstance.acquireTokenPopup(loginRequest)
				return response.accessToken
			} catch (popupError) {
				console.error('Error con popup de autenticación:', popupError)
				throw new Error('No se pudo obtener el token de acceso')
			}
		}
	}

	/**
	 * Extrae información del enlace de SharePoint
	 */
	parseSharePointUrl(sharePointUrl) {
		try {
			// URL ejemplo: https://atentoglobal-my.sharepoint.com/:x:/g/personal/nestor_gomez_co_atento_com/EWl88SQUeRdPlVRrXpY6npABHnAXrgapwCodcLkODvhUkA?e=Ty7V5p
			
			// Extraer el tenant (atentoglobal)
			const tenantMatch = sharePointUrl.match(/https:\/\/([^-]+)/)
			const tenant = tenantMatch ? tenantMatch[1] : 'atentoglobal'
			
			// Extraer el usuario del enlace personal
			const userMatch = sharePointUrl.match(/personal\/([^\/]+)/)
			if (!userMatch) {
				throw new Error('No se pudo extraer el usuario del enlace')
			}
			const userPath = userMatch[1]
			
			// Extraer el ID del archivo
			const idMatch = sharePointUrl.match(/\/([A-Za-z0-9_-]{28,})/)
			if (!idMatch) {
				throw new Error('No se pudo extraer el ID del archivo del enlace')
			}
			const fileId = idMatch[1]
			
			return {
				tenant,
				userPath,
				fileId,
				siteUrl: `${tenant}-my.sharepoint.com`,
				fullSiteUrl: `https://${tenant}-my.sharepoint.com/personal/${userPath}`
			}
		} catch (error) {
			console.error('Error parsing SharePoint URL:', error)
			throw new Error('URL de SharePoint no válida')
		}
	}

	/**
	 * Descarga el archivo Excel desde SharePoint
	 */
	async downloadExcelFromSharePoint(sharePointUrl) {
		try {
			const accessToken = await this.getAccessToken()
			const urlInfo = this.parseSharePointUrl(sharePointUrl)
			
			console.log('🔍 Información extraída del enlace:', urlInfo)
			
			// Intentar varias estrategias para obtener el archivo
			let fileContent = null
			
			// Estrategia 1: Buscar por ID de archivo directo
			try {
				fileContent = await this.getFileByDirectId(accessToken, urlInfo.fileId)
				if (fileContent) {
					console.log('✅ Archivo obtenido por ID directo')
					return fileContent
				}
			} catch (error) {
				console.log('⚠️ Falló estrategia 1 (ID directo):', error.message)
			}
			
			// Estrategia 2: Buscar en el drive del usuario
			try {
				fileContent = await this.searchFileInUserDrive(accessToken, 'guionesWhatsapp.xlsx')
				if (fileContent) {
					console.log('✅ Archivo encontrado en drive del usuario')
					return fileContent
				}
			} catch (error) {
				console.log('⚠️ Falló estrategia 2 (drive usuario):', error.message)
			}
			
			// Estrategia 3: Buscar por nombre en el sitio
			try {
				fileContent = await this.searchFileInSite(accessToken, urlInfo, 'guionesWhatsapp.xlsx')
				if (fileContent) {
					console.log('✅ Archivo encontrado en el sitio')
					return fileContent
				}
			} catch (error) {
				console.log('⚠️ Falló estrategia 3 (búsqueda en sitio):', error.message)
			}
			
			throw new Error('No se pudo encontrar el archivo Excel en ninguna ubicación')
			
		} catch (error) {
			console.error('Error descargando desde SharePoint:', error)
			throw error
		}
	}

	/**
	 * Estrategia 1: Obtener archivo por ID directo
	 */
	async getFileByDirectId(accessToken, fileId) {
		const response = await fetch(`https://graph.microsoft.com/v1.0/me/drive/items/${fileId}/content`, {
			headers: {
				'Authorization': `Bearer ${accessToken}`,
			},
		})
		
		if (response.ok) {
			return await response.arrayBuffer()
		}
		
		throw new Error(`Error HTTP ${response.status}: ${response.statusText}`)
	}

	/**
	 * Estrategia 2: Buscar en el drive del usuario
	 */
	async searchFileInUserDrive(accessToken, fileName) {
		const searchResponse = await fetch(`https://graph.microsoft.com/v1.0/me/drive/search(q='${fileName}')`, {
			headers: {
				'Authorization': `Bearer ${accessToken}`,
			},
		})
		
		if (!searchResponse.ok) {
			throw new Error(`Error buscando archivo: ${searchResponse.status}`)
		}
		
		const searchData = await searchResponse.json()
		console.log('🔍 Resultados de búsqueda en drive:', searchData)
		
		if (searchData.value && searchData.value.length > 0) {
			const file = searchData.value[0] // Tomar el primer resultado
			
			const fileResponse = await fetch(`https://graph.microsoft.com/v1.0/me/drive/items/${file.id}/content`, {
				headers: {
					'Authorization': `Bearer ${accessToken}`,
				},
			})
			
			if (fileResponse.ok) {
				return await fileResponse.arrayBuffer()
			}
		}
		
		throw new Error('Archivo no encontrado en drive del usuario')
	}

	/**
	 * Estrategia 3: Buscar en el sitio específico
	 */
	async searchFileInSite(accessToken, urlInfo, fileName) {
		// Primero obtener el sitio
		const siteResponse = await fetch(`https://graph.microsoft.com/v1.0/sites/${urlInfo.siteUrl}:/personal/${urlInfo.userPath}`, {
			headers: {
				'Authorization': `Bearer ${accessToken}`,
			},
		})
		
		if (!siteResponse.ok) {
			throw new Error(`Error obteniendo sitio: ${siteResponse.status}`)
		}
		
		const siteData = await siteResponse.json()
		console.log('🏢 Información del sitio:', siteData)
		
		// Buscar en el drive del sitio
		const searchResponse = await fetch(`https://graph.microsoft.com/v1.0/sites/${siteData.id}/drive/search(q='${fileName}')`, {
			headers: {
				'Authorization': `Bearer ${accessToken}`,
			},
		})
		
		if (!searchResponse.ok) {
			throw new Error(`Error buscando en sitio: ${searchResponse.status}`)
		}
		
		const searchData = await searchResponse.json()
		console.log('🔍 Resultados de búsqueda en sitio:', searchData)
		
		if (searchData.value && searchData.value.length > 0) {
			const file = searchData.value[0]
			
			const fileResponse = await fetch(`https://graph.microsoft.com/v1.0/sites/${siteData.id}/drive/items/${file.id}/content`, {
				headers: {
					'Authorization': `Bearer ${accessToken}`,
				},
			})
			
			if (fileResponse.ok) {
				return await fileResponse.arrayBuffer()
			}
		}
		
		throw new Error('Archivo no encontrado en el sitio')
	}
}

export const sharepointService = new SharePointService()