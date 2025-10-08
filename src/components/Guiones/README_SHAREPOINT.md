# Configuración de SharePoint para Guiones

Esta guía te ayudará a configurar la integración con SharePoint Online para cargar los guiones directamente desde la nube.

## 🔧 Configuración requerida

### 1. Registrar aplicación en Azure AD

Para que la aplicación pueda acceder a SharePoint, necesitas registrar una aplicación en Azure Active Directory:

1. Ve a [Azure Portal](https://portal.azure.com)
2. Busca y selecciona "Azure Active Directory"
3. En el menú lateral, selecciona "App registrations"
4. Haz clic en "New registration"
5. Completa el formulario:
   - **Name**: "WT Claro SWAT - SharePoint Access"
   - **Supported account types**: "Accounts in this organizational directory only"
   - **Redirect URI**: 
     - Tipo: SPA (Single-page application)
     - URL: `http://localhost:3000` (para desarrollo) o tu URL de producción

### 2. Configurar permisos API

Después de crear la aplicación:

1. Ve a "API permissions" en tu aplicación registrada
2. Haz clic en "Add a permission"
3. Selecciona "Microsoft Graph"
4. Selecciona "Delegated permissions"
5. Agrega estos permisos:
   - `User.Read`
   - `Files.Read`
   - `Files.Read.All`
   - `Sites.Read.All`

6. Haz clic en "Grant admin consent" (requiere permisos de administrador)

### 3. Obtener el Client ID

1. En tu aplicación registrada, ve a "Overview"
2. Copia el "Application (client) ID"
3. Pega este ID en el archivo `src/config/msalConfig.js`:

```javascript
export const msalConfig = {
	auth: {
		clientId: "tu-client-id-aqui", // 👈 Reemplaza esto
		authority: "https://login.microsoftonline.com/common",
		redirectUri: window.location.origin,
		postLogoutRedirectUri: window.location.origin,
	},
	// ... resto de la configuración
}
```

## 🚀 Cómo usar

### 1. Acceder a la nueva versión

Navega a: `http://localhost:3000/whatsAppSharePoint`

### 2. Iniciar sesión

1. Haz clic en "Iniciar Sesión" 
2. Se abrirá una ventana popup de Microsoft
3. Inicia sesión con tu cuenta de Atento (@atento.com)
4. Acepta los permisos solicitados

### 3. Cargar archivo desde SharePoint

1. Copia la URL completa de tu archivo Excel de SharePoint
   - Ejemplo: `https://atentoglobal-my.sharepoint.com/:x:/g/personal/nestor_gomez_co_atento_com/EWl88SQUeRdPlVRrXpY6npABHnAXrgapwCodcLkODvhUkA?e=Ty7V5p`
2. Pégala en el campo "URL de SharePoint"
3. Haz clic en "Cargar"

## 📋 Estructura del archivo Excel

El archivo Excel debe tener esta estructura exacta:

| TIPOLOGIA | TITULO | GUIONES |
|-----------|---------|---------|
| SALUDO | Saludo inicial | Buenos días, mi nombre es... |
| DESPEDIDA | Cierre de llamada | Gracias por contactarnos... |

**Importante**: 
- Las columnas deben llamarse exactamente: `TIPOLOGIA`, `TITULO`, `GUIONES`
- La primera fila debe ser el encabezado
- Usa formato `.xlsx` (Excel)

## 🔍 Solución de problemas

### Error: "No se pudo obtener el token de acceso"
- Verifica que hayas configurado correctamente el Client ID
- Asegúrate de que los permisos estén otorgados
- Intenta cerrar sesión y volver a iniciarla

### Error: "Archivo no encontrado"
- Verifica que la URL de SharePoint sea correcta
- Asegúrate de que tengas permisos para acceder al archivo
- El archivo debe estar en formato Excel (.xlsx)

### Error: "Estructura incorrecta"
- Verifica que las columnas se llamen exactamente: TIPOLOGIA, TITULO, GUIONES
- Asegúrate de que la primera fila contenga los encabezados

## 📞 Soporte

Si tienes problemas con la configuración, contacta al equipo de desarrollo.

## 🔄 Diferencias con la versión local

| Característica | Versión Local | Versión SharePoint |
|----------------|---------------|-------------------|
| **Ubicación archivo** | `public/ddbb/guionesWhatsapp.xlsx` | SharePoint Online |
| **Actualización** | Manual (reemplazar archivo) | Automática (desde SharePoint) |
| **Autenticación** | No requerida | Microsoft Login |
| **Colaboración** | Individual | Múltiples usuarios |
| **URL acceso** | `/whatsApp` | `/whatsAppSharePoint` |

¡La integración con SharePoint permite colaboración en tiempo real y actualizaciones automáticas! 🎉