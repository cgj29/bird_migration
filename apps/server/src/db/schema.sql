CREATE TABLE IF NOT EXISTS species (
    species_code VARCHAR(10) PRIMARY KEY,
    common_name VARCHAR(255) NOT NULL,
    scientific_name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS sightings (
    id SERIAL PRIMARY KEY,
    species_code VARCHAR(10) REFERENCES species(species_code),
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    observation_date TIMESTAMP NOT NULL,
    how_many INTEGER,
    location_name VARCHAR(255),
    location_id VARCHAR(20),
    sub_id VARCHAR(20) UNIQUE,
    fetched_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_sightings_species ON sightings(species_code);
CREATE INDEX idx_sightings_date ON sightings(observation_date);