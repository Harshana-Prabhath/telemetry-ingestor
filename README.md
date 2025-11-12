##IoT Telemetry Ingestor

This is a minial IoT telemetry ingestor project built using NestJs.

This app contains an API endpoint to ingest readings from divices, save them to MongoDB, caches the latest reading in Redis and send alerts to a webhook for high-threshold values.

##🚀 To run the Project:

1. Clone the repository.
2. Install the necessary dependencies.
   `npm install`

3. Set up environment variables

- Create a .env file in the root directory.
- Copy the contents of .env.example into it.
- Fill in the values for MONGO_URI, REDIS_URL, and ALERT_WEBHOOK_URL.

4. Run the Application:
   `npm run start:dev`

##🔧 Project Details:

This app uses a free-tier cluston on MongoDB Atlas for data persistence.

Webhook URL

To monitor alerts, Please use the below provided URL, which is configured in the env file:
https://webhook.site/f2e4f069-dc53-42bb-b018-d0c7af7e3f59

##🤖 Ai Assistance :

As permitted in the exercise, AI was used for the following tasks:

- Error Debugging: Pasted TypeScript errors (like the string | undefined issue with ConfigService) to get a quick explanation and fix.
- Windows curl Syntax: Asked for help to correct the curl command syntax for Windows Command Prompt (handling single vs. double quotes).
