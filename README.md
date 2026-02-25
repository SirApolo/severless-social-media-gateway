# Serverless Social Media Gateway 🚀

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![AWS Amplify](https://img.shields.io/badge/AWS%20Amplify-FF9900?style=for-the-badge&logo=aws-amplify&logoColor=white)](https://aws.amazon.com/amplify/)
[![AWS Lambda](https://img.shields.io/badge/AWS%20Lambda-FF9900?style=for-the-badge&logo=aws-lambda&logoColor=white)](https://aws.amazon.com/lambda/)
[![Amazon API Gateway](https://img.shields.io/badge/Amazon%20API%20Gateway-FF4F8B?style=for-the-badge&logo=amazon-api-gateway&logoColor=white)](https://aws.amazon.com/api-gateway/)
[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)

## 📖 Project Overview

**Serverless Social Media Gateway** is a modern, high-performance web application designed to sanitize and streamline social media sharing URLs. By stripping away intrusive tracking parameters and user identifiers, this tool ensures privacy and clean link sharing. 

Built as a full-stack serverless monorepo, the project leverages Next.js on the frontend (hosted via AWS Amplify) and a robust AWS Lambda backend (Python) exposed through Amazon API Gateway. This architecture was chosen to guarantee infinite scalability, zero underlying infrastructure management, and a pay-as-you-go cost model that approaches zero during idle periods.

### 🗂️ Project Structure
```text
/
├── app/                  # Next.js frontend application (React, antd)
├── lambda/               # AWS Lambda backend (Python, requests)
├── .github/              # (Optional) CI/CD workflows
├── .gitignore            # Monorepo ignore rules
└── README.md             # Project documentation
```

---

## 🏗️ Architecture

```mermaid
graph LR
    Client[Browser / Client] -->|HTTPS| Amplify[AWS Amplify<br/>Next.js Frontend]
    Amplify -->|REST API Call| APIGW[Amazon API Gateway<br/>REST API]
    APIGW -->|Lambda Proxy Integration| Lambda[AWS Lambda<br/>Python 3.12]
    Lambda -.->|Sanitize & Resolve| External[External Social Media APIs]
```

---

## ✨ Key Features

- **Privacy First:** Instantly removes tracking data and user identification from social media URLs.
- **Serverless First:** 100% serverless architecture ensuring high availability and zero maintenance.
- **Modern UI:** Built with Next.js and Ant Design (antd) for a sleek, responsive, and accessible user experience.
- **Resilient Backend:** Python-based URL resolution engine capable of handling complex redirection chains safely.
- **Secure:** Strict CORS policies and payload validation to protect the backend infrastructure.

---

## 🛠️ Technical Challenges & Solutions

To ensure stability, security, and performance at scale, the following architectural decisions and challenges were addressed:

### 1. The "Serverless First" Paradigm
**Challenge:** We needed an architecture that could scale automatically from zero to thousands of concurrent requests without provisioning or managing servers, while keeping costs strictly correlated to usage.
**Solution:** A combination of AWS Lambda (Python 3.12) and API Gateway. This decoupled integration provides millisecond billing, immediate scaling, and offloads routing/throttling to AWS, leaving the application code focused purely on business logic.

### 2. CORS Management & Cross-Origin Security
**Challenge:** The frontend (hosted on an AWS Amplify domain) needed secure access to the Lambda function via API Gateway, requiring strict Cross-Origin Resource Sharing (CORS) rules to prevent unauthorized consumption.
**Solution:** Configured API Gateway to handle `OPTIONS` preflight requests explicitly. The `Access-Control-Allow-Origin` header is strictly bound to the Amplify domain, ensuring only authorized clients can consume the REST API.

### 3. Error Handling & Resilience
**Challenge:** External social media platforms often change their redirection logic, time out, or return unpredictable payloads. The frontend user experience cannot suffer due to backend or third-party instability.
**Solution:** Implemented robust defensive programming in the Python Lambda function using the `requests` library. 
- **Timeouts:** Hard limits (10s) prevent Lambda timeouts and runaway costs.
- **Graceful Degradation:** The Lambda function catches exceptions globally (`try/except`) and maps them to standard HTTP status codes (200 OK, 400 Bad Request for malformed URLs, 500 Internal Server Error for unhandled exceptions).
- **Friendly UX:** The Next.js frontend intelligently interprets these standard status codes and presents human-readable error messages via Ant Design components.

### 4. Security & Payload Validation
**Challenge:** Malicious payloads or excessively large requests could compromise the Lambda function.
**Solution:** The Lambda function rigorously validates the incoming JSON payload, ensuring the existence of the `url` key, asserting it is a string, and enforcing the presence of the `http` scheme before any processing begins.

---

## 💻 Installation & Local Development

### Prerequisites
- Node.js (v18+)
- Python (3.12+)
- npm or yarn

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables:
   Copy `.env.example` to `.env.local` and populate `NEXT_PUBLIC_LAMBDA_API_URL` with your API Gateway endpoint.
   ```bash
   cp .env.example .env.local
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

---

## 🚀 Deployment Guide

This project utilizes manual/scripted deployments to enforce infrastructure-as-code principles and strict version control.

### Part 1: AWS Lambda Backend (Python)

To deploy the Python function, you must bundle the code alongside its external dependencies (`requests`).

1. **Navigate to the Lambda directory:**
   ```bash
   cd lambda
   ```
2. **Install dependencies locally into a build folder:**
   ```bash
   pip install requests -t package/
   ```
3. **Copy the function code into the package folder:**
   ```bash
   cp lambda_function.py package/
   ```
4. **Create the Deployment ZIP:**
   Navigate into the `package` folder and zip the contents (not the folder itself).
   ```bash
   cd package
   zip -r ../deployment_package.zip .
   ```
5. **Deploy to AWS:**
   Upload `deployment_package.zip` via the AWS Lambda Console. Ensure the handler is set to `lambda_function.lambda_handler` and the runtime is Python 3.12. Configure the API Gateway trigger with Lambda Proxy Integration.

### Part 2: Next.js Frontend (AWS Amplify)

1. Push your repository to GitHub/GitLab/Bitbucket.
2. Open the **AWS Amplify Console**.
3. Select **"Host web app"** and connect your repository.
4. Point Amplify to the `app/` directory (if configured as a monorepo, update the basic build settings `baseDirectory` to `app`).
5. In the Amplify Build Settings, ensure environment variables (like `NEXT_PUBLIC_LAMBDA_API_URL`) are injected properly during the build phase.
6. Trigger the build. Amplify will automatically detect the Next.js framework (SSR/SSG constraints) and deploy to the edge.

---

## 🚀 Future Roadmap

- Infrastructure as Code (IaC): Migrate the manual AWS setup to Terraform or AWS SAM for better reproducibility.

- Observability: Implement AWS X-Ray for end-to-end tracing and better debugging of external API latencies.

- CI/CD: Automate the Lambda ZIP creation and upload using GitHub Actions.

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
