# Factory.io - Frontend

Interfaz web de la tienda Factory.io, desarrollada con React. Permite explorar productos y categorías, registrarse e iniciar sesión, y acceder a las funciones de pedidos según el rol de usuario.

## Requisitos

- Node.js y npm.
- El backend Factory.io disponible en `http://localhost:8080`.

## Instalar y ejecutar

En Windows PowerShell, usa `npm.cmd` para evitar problemas con la política de ejecución de `npm.ps1`:

```powershell
npm.cmd ci
npm.cmd start
```

La aplicación se abrirá en [http://localhost:3000](http://localhost:3000). La URL de la API está configurada actualmente en los servicios del frontend como `http://localhost:8080/api/v1`; el backend debe permitir el origen `http://localhost:3000`.

## Funcionalidades

- Catálogo de productos y navegación por categorías.
- Registro e inicio de sesión.
- Restauración de sesión y renovación de credenciales mediante cookie `HttpOnly`.
- Historial de pedidos para usuarios autenticados.
- Vistas protegidas según rol:
  - `ADMIN`: gestión administrativa.
  - `VENDEDOR`: gestión de inventario y acceso a pedidos.
  - `CLIENTE`: tienda y consulta de sus pedidos.

La autorización definitiva la valida el backend. Ocultar una vista en el frontend no reemplaza los controles de acceso de la API.

## Comandos

Crear la compilación de producción:

```powershell
npm.cmd run build
```

Ejecutar las pruebas:

```powershell
npm.cmd test
```

## Estructura principal

- `src/pages`: páginas de la tienda y vistas por rol.
- `src/components`: componentes reutilizables y navegación.
- `src/services`: comunicación HTTP con la API.
- `src/context`: estado y restauración de autenticación.
- `public`: recursos estáticos.
- `Dockerfile` y `nginx.conf`: configuración de imagen web con Nginx.

## Repositorio relacionado

El backend Spring Boot se mantiene en un repositorio separado. Para ejecutar la aplicación local completa, inicia primero el backend y su base de datos MySQL.
