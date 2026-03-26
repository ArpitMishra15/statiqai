# Statiq

Graph-based SAP Order-to-Cash explorer built with Express, SQLite, React, Vite, and `react-force-graph`.

## Run

```bash
npm install
npm run seed
npm start
```

In another terminal:

```bash
npm run dev:client
```

## API
`POST /api/query`

```json
{
  "query": "Show the top 5 billing documents by total net amount with the sold-to customer."
}
```

## Notes

- Backend follows `routes -> controllers -> services -> db`
- Database seeds from `backend/data/sap-o2c-data`
- Query execution is SELECT-only and schema-grounded
- Graph expansion maps the shared O2C tables around a selected record, including master data, item tables, plants, and the core `Sales Order -> Delivery -> Billing -> Accounting -> Payment` flow

## Deployment

- Frontend: Vercel
- Backend: Render
- Database: SQLite (demo purpose)