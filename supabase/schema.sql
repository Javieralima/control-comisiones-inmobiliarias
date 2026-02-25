-- Create enum types to match TypeScript unions
CREATE TYPE user_role AS ENUM ('COORDINADOR', 'COMERCIAL', 'ADMIN');
CREATE TYPE contract_type AS ENUM ('AUTONOMO', 'ASALARIADO');
CREATE TYPE operation_status AS ENUM ('PENDIENTE', 'FIRMADA', 'COBRADA', 'CERRADA', 'CANCELADA');
CREATE TYPE operation_role AS ENUM ('CAPTADOR', 'VENDEDOR', 'COORDINADOR', 'DIRECTOR_COMERCIAL');
CREATE TYPE settlement_status AS ENUM ('BORRADOR', 'APROBADO', 'PAGADO');

-- Agents Table
CREATE TABLE agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    rol user_role NOT NULL,
    tipo_contrato contract_type NOT NULL,
    config_fiscal JSONB NOT NULL DEFAULT '{"retencion_irpf": 0, "impuesto_indirecto": 0, "nombre_impuesto_indirecto": "NONE"}',
    estado TEXT NOT NULL DEFAULT 'ACTIVO',
    avatar_url TEXT,
    telefono TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Properties Table
CREATE TABLE properties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    address TEXT NOT NULL,
    price NUMERIC,
    bedrooms INTEGER,
    bathrooms INTEGER,
    parking INTEGER,
    url TEXT,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Operations Table
CREATE TABLE operations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
    referencia TEXT UNIQUE NOT NULL,
    direccion_inmueble TEXT NOT NULL,
    fecha_firma DATE NOT NULL,
    precio_venta NUMERIC NOT NULL,
    comision_total_agencia NUMERIC NOT NULL,
    estado operation_status NOT NULL DEFAULT 'PENDIENTE',
    observaciones TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Operation Participants Table (Many-to-Many relationship between Operations and Agents)
CREATE TABLE operation_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    operacion_id UUID NOT NULL REFERENCES operations(id) ON DELETE CASCADE,
    agente_id UUID NOT NULL REFERENCES agents(id) ON DELETE RESTRICT,
    rol_en_venta operation_role NOT NULL,
    porcentaje_reparto NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(operacion_id, agente_id, rol_en_venta)
);

-- Settlements Table
CREATE TABLE settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    agente_id UUID NOT NULL REFERENCES agents(id) ON DELETE RESTRICT,
    periodo TEXT NOT NULL, -- Format: YYYY-MM
    fecha_generacion DATE NOT NULL,
    total_honorarios NUMERIC NOT NULL,
    base_imponible_irpf NUMERIC NOT NULL,
    monto_irpf NUMERIC NOT NULL,
    base_imponible_iva_igic NUMERIC NOT NULL,
    monto_iva_igic NUMERIC NOT NULL,
    total_a_pagar NUMERIC NOT NULL,
    estado settlement_status NOT NULL DEFAULT 'BORRADOR',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Settlement Details Table
CREATE TABLE settlement_details (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    settlement_id UUID NOT NULL REFERENCES settlements(id) ON DELETE CASCADE,
    operacion_id UUID NOT NULL REFERENCES operations(id) ON DELETE RESTRICT,
    referencia_operacion TEXT NOT NULL,
    rol operation_role NOT NULL,
    base_comision NUMERIC NOT NULL,
    porcentaje_aplicado NUMERIC NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE operation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE settlement_details ENABLE ROW LEVEL SECURITY;

-- Create policies (For this MVP, allow full access to authenticated users)
CREATE POLICY "Enable read access for all users" ON agents FOR SELECT USING (true);
CREATE POLICY "Enable all access for all users" ON agents FOR ALL USING (true);

CREATE POLICY "Enable read access for all users" ON properties FOR SELECT USING (true);
CREATE POLICY "Enable all access for all users" ON properties FOR ALL USING (true);

CREATE POLICY "Enable read access for all users" ON operations FOR SELECT USING (true);
CREATE POLICY "Enable all access for all users" ON operations FOR ALL USING (true);

CREATE POLICY "Enable read access for all users" ON operation_participants FOR SELECT USING (true);
CREATE POLICY "Enable all access for all users" ON operation_participants FOR ALL USING (true);

CREATE POLICY "Enable read access for all users" ON settlements FOR SELECT USING (true);
CREATE POLICY "Enable all access for all users" ON settlements FOR ALL USING (true);

CREATE POLICY "Enable read access for all users" ON settlement_details FOR SELECT USING (true);
CREATE POLICY "Enable all access for all users" ON settlement_details FOR ALL USING (true);

-- Functions and Triggers
-- Optional: We can add a function to calculate participant 'monto_calculado' dynamically, 
-- but given the MVP scope, that math is handled actively in Next.js (Commission Engine).
