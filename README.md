# SMS Forwarder MVP

Clon MVP de SMS Forwarder para Android usando React Native + Expo (bare workflow), TypeScript estricto y Clean Architecture.

## Caracteristicas

- Captura de SMS entrantes en Android.
- Evaluacion por reglas activas (campo remitente o cuerpo, texto o regex).
- Reenvio automatico a Telegram Bot API si hay coincidencia.
- Registro de los ultimos 50 SMS procesados con estado: reenviado, filtrado o error.
- Configuracion de botToken y chatId desde la app.
- Mensaje de prueba para validar conexion Telegram.

## Arquitectura

Estructura por capas:

- src/domain: entidades y servicios de dominio.
- src/application: puertos y casos de uso.
- src/infrastructure: repositorios AsyncStorage y gateways externos.
- src/presentation: pantallas React Native, componentes y contenedor DI.

Regla aplicada: la UI no importa AsyncStorage, fetch ni listener SMS directamente.

## Requisitos

- Node.js 20+
- Android Studio o dispositivo Android fisico
- Expo CLI disponible via npx

## Instalacion

1. Instalar dependencias:

npm install

2. (Recomendado para bare workflow) generar carpeta nativa Android:

npx expo prebuild --platform android

3. Ejecutar en Android:

npm run android

## Permisos Android

La app solicita en runtime:

- READ_SMS
- RECEIVE_SMS

Y declara en app.json:

- FOREGROUND_SERVICE
- INTERNET
- POST_NOTIFICATIONS

## Configurar Bot de Telegram

1. Abrir Telegram y hablar con BotFather.
2. Ejecutar /newbot y crear un bot.
3. Guardar el bot token.
4. Obtener chatId:
   - Enviar un mensaje al bot desde el chat destino.
   - Consultar: https://api.telegram.org/bot<TU_TOKEN>/getUpdates
   - Buscar chat.id en el JSON.
5. En la pantalla Configuracion de la app, ingresar botToken y chatId.
6. Pulsar Enviar mensaje de prueba.

## Flujo E2E esperado

1. Llega SMS al telefono.
2. Servicio en background lo intercepta.
3. Se evalua contra reglas activas.
4. Si coincide: se envia a Telegram y se registra como reenviado.
5. Si no coincide: se registra como filtrado.
6. Si falla envio: se registra como error con motivo visible en Home.

## Tests y cobertura

Ejecutar tests:

npm test

Ejecutar cobertura:

npm run test:coverage

La configuracion de Jest exige umbral global minimo de 70%.

## Notas MVP

- Alcance solo Android.
- Sin backend propio.
- Sin autenticacion.
- Ofuscacion del botToken con base64 para almacenamiento local.
- No se imprime botToken en logs.
