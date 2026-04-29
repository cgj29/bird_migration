# bird_migration

# TODO
    1. Frontend Render; Map Visualization (Mapbox GL JS)
    2. Data visualization layer (Deck.gl)
    3. UI Framework (React)
    4. Animation + state (Native React)
    5. Backend Server (Node.js + Express)
    6. Data Source: eBird API
    7. Probabilistic Modeling layer: Marko / transition model
        a. Python for modeling
    8. PostgreSQL for data storage
# Pipeline 
    1. Ingest from eBird API
    2. Process data
    3. Model (Generate probobaility maps, predict movements)
    4. Serve
    5. Visualize
# Visualize Deck GL:
    1. Scatter plot layer of raw sitings
    2. HeatMap Layer, density (KDE)
    3. ArcLayer, migration flows
    4. TripsLayer migration over time

