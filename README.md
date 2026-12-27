# SME Growth Advisor – AI Business Operating System

An intelligent business operating system powered by **DronaHQ Agent Webhooks**. This application provides real-time cashflow management, pricing intelligence, and supplier advisory to help SMEs optimize their operations, manage finances, and maximize growth.


> **Turn business data into practical decisions:** Explore cash flow, pricing, supplier performance, and growth scenarios from one SME-focused dashboard.
## Key Features

- **Real-Time Dashboard**: Comprehensive view of your business health, tracking Total Revenue, Net Profit, Cash Flow, and Pending Receivables.
- **AI Business Advisor**: An integrated AI chat assistant powered by DronaHQ to query business data, gain insights on sales, inventory, customers, and get personalized recommendations.
- **Business Health Score**: Automated health assessment based on profitability, liquidity, operations, and growth metrics.
- **Pricing Advisor (AI)**: Analyzes demand and provides actionable recommendations for price adjustments to maximize profit via DronaHQ AI.
- **Supplier Intelligence**: Monitors supplier performance and identifies savings opportunities through smart recommendations via DronaHQ AI.
- **Growth Simulator**: Interactive "What-If" scenario planning to forecast the impact of business changes on net profit via DronaHQ AI.
- **Inventory & Collections Management**: Automated alerts for low stock items and overdue payments to ensure smooth operations.

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript, Chart.js for data visualization.
- **Backend**: Python, FastAPI for robust and fast API endpoints.
- **Database**: SQLite, with automatic data initialization from CSV datasets (products, customers, suppliers, sales, etc.).
- **AI Integration**: DronaHQ Agent Webhooks powering the chat assistant, pricing, growth simulations, and supplier intelligence.

## Project Structure

- `index.html`: Main dashboard and application UI.
- `app.js`: Frontend logic, chart initialization, dynamic DOM updates, and API communication.
- `styles.css`: Custom styling, modern layouts, and responsive design.
- `api.py`: Python FastAPI backend providing data endpoints, KPI computation, and webhook proxying to DronaHQ.
- `*.csv`: Sample datasets for initializing the SQLite database.

## Prerequisites

- Python 3.8+
- Modern Web Browser
- DronaHQ Agent API Key & Webhook URL

## Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/D-Harsha-vardhan/Nasiko-Orchestrator.git
   cd Nasiko-Orchestrator
   ```

2. **Install Backend Dependencies**:
   Install the required Python packages:
   ```bash
   pip install fastapi uvicorn pydantic requests
   ```

3. **Configure DronaHQ API Key**:
   Ensure your DronaHQ Webhook URL and API Key are properly configured in `api.py`.

4. **Run the Backend Server**:
   Start the FastAPI server using `uvicorn`:
   ```bash
   python api.py
   # Or run via uvicorn directly: uvicorn api:app --reload --host 0.0.0.0 --port 8080
   ```
   *(Note: The `api.py` file automatically initializes the `sme_data.db` SQLite database from the included CSV files upon starting.)*

5. **Access the Frontend**:
   Navigate to `http://localhost:8080/` in your browser.

## API Endpoints

The backend provides various endpoints to fetch business data:
- `/api/kpis` & `/api/kpis/summary`: Core business metrics and AI insights.
- `/api/sales`: Sales transactions.
- `/api/products` & `/api/inventory`: Product details and stock levels.
- `/api/customers` & `/api/pending-payments`: Customer profiles and overdue invoices.
- `/api/suppliers` & `/api/purchase-orders`: Procurement and supplier data.
- `/api/chat`: AI chat interface proxying to DronaHQ webhook.
- `/api/pricing-advisor`: Generates pricing strategies via DronaHQ.
- `/api/growth-advisor`: Simulates growth scenarios via DronaHQ.

## Architecture & Workflows

### DronaHQ Integration Flowchart
```mermaid
graph TD;
    User[User / Frontend] -->|API Request| FastAPI[FastAPI Backend];
    FastAPI -->|Extracts Context| Context[Database & KPIs];
    Context -->|Constructs Prompt| Payload[JSON Payload];
    Payload -->|POST /webhook| DronaHQ[DronaHQ Agent Webhook];
    DronaHQ -->|LLM Inference| LLM[AI Model];
    LLM -->|Returns Structured JSON| DronaHQ;
    DronaHQ -->|Webhook Response| FastAPI;
    FastAPI -->|Parsed Result| User;
```

### Pricing Advisor (AI) Flow
```mermaid
graph TD;
    A[Sales Data & KPIs] --> B[DronaHQ Agent];
    C[Competitor Pricing] --> B;
    B --> D{Demand Elasticity Assessment};
    D -- High Demand --> E[Recommendation: Increase Price];
    D -- Stable Demand --> F[Recommendation: Maintain Price];
    D -- Low Demand --> G[Recommendation: Reduce Price];
    E --> H[Dashboard Display];
    F --> H;
    G --> H;
```

### Supplier Intelligence Flow
```mermaid
graph TD;
    A[Purchase Orders] --> B[Supplier Data Analysis];
    B --> C{Calculate Reliability Score};
    C -->|On-time Delivery| D[Score +];
    C -->|Quality Issues| E[Score -];
    C -->|Cost Variance| F[Score Adjusted];
    D --> G[DronaHQ Agent Context];
    E --> G;
    F --> G;
    G --> H[Actionable Supplier Alerts & Insight];
```

### Growth Simulator Flow
```mermaid
graph LR;
    A[User Inputs What-If Scenario] --> B[Load Base KPIs];
    B --> C[Send to DronaHQ Agent];
    C --> D[DronaHQ Predicts Multipliers];
    D --> E[Forecast New Net Profit];
    E --> F[Visualize Potential Impact];
```
