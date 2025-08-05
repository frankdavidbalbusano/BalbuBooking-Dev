// Lista de estados y condados para servicios a domicilio
export const US_STATES = [
  { value: 'AL', label: 'Alabama' },
  { value: 'AK', label: 'Alaska' },
  { value: 'AZ', label: 'Arizona' },
  { value: 'AR', label: 'Arkansas' },
  { value: 'CA', label: 'California' },
  { value: 'CO', label: 'Colorado' },
  { value: 'CT', label: 'Connecticut' },
  { value: 'DE', label: 'Delaware' },
  { value: 'FL', label: 'Florida' },
  { value: 'GA', label: 'Georgia' },
  { value: 'HI', label: 'Hawaii' },
  { value: 'ID', label: 'Idaho' },
  { value: 'IL', label: 'Illinois' },
  { value: 'IN', label: 'Indiana' },
  { value: 'IA', label: 'Iowa' },
  { value: 'KS', label: 'Kansas' },
  { value: 'KY', label: 'Kentucky' },
  { value: 'LA', label: 'Louisiana' },
  { value: 'ME', label: 'Maine' },
  { value: 'MD', label: 'Maryland' },
  { value: 'MA', label: 'Massachusetts' },
  { value: 'MI', label: 'Michigan' },
  { value: 'MN', label: 'Minnesota' },
  { value: 'MS', label: 'Mississippi' },
  { value: 'MO', label: 'Missouri' },
  { value: 'MT', label: 'Montana' },
  { value: 'NE', label: 'Nebraska' },
  { value: 'NV', label: 'Nevada' },
  { value: 'NH', label: 'New Hampshire' },
  { value: 'NJ', label: 'New Jersey' },
  { value: 'NM', label: 'New Mexico' },
  { value: 'NY', label: 'New York' },
  { value: 'NC', label: 'North Carolina' },
  { value: 'ND', label: 'North Dakota' },
  { value: 'OH', label: 'Ohio' },
  { value: 'OK', label: 'Oklahoma' },
  { value: 'OR', label: 'Oregon' },
  { value: 'PA', label: 'Pennsylvania' },
  { value: 'RI', label: 'Rhode Island' },
  { value: 'SC', label: 'South Carolina' },
  { value: 'SD', label: 'South Dakota' },
  { value: 'TN', label: 'Tennessee' },
  { value: 'TX', label: 'Texas' },
  { value: 'UT', label: 'Utah' },
  { value: 'VT', label: 'Vermont' },
  { value: 'VA', label: 'Virginia' },
  { value: 'WA', label: 'Washington' },
  { value: 'WV', label: 'West Virginia' },
  { value: 'WI', label: 'Wisconsin' },
  { value: 'WY', label: 'Wyoming' }
];

export const COUNTIES_BY_STATE: Record<string, { value: string; label: string }[]> = {
  FL: [
    { value: 'miami-dade', label: 'Miami-Dade County' },
    { value: 'broward', label: 'Broward County' },
    { value: 'palm-beach', label: 'Palm Beach County' },
    { value: 'hillsborough', label: 'Hillsborough County' },
    { value: 'orange', label: 'Orange County' },
    { value: 'pinellas', label: 'Pinellas County' },
    { value: 'duval', label: 'Duval County' },
    { value: 'lee', label: 'Lee County' },
    { value: 'polk', label: 'Polk County' },
    { value: 'volusia', label: 'Volusia County' }
  ],
  NY: [
    { value: 'new-york', label: 'New York County (Manhattan)' },
    { value: 'kings', label: 'Kings County (Brooklyn)' },
    { value: 'queens', label: 'Queens County' },
    { value: 'bronx', label: 'Bronx County' },
    { value: 'richmond', label: 'Richmond County (Staten Island)' },
    { value: 'nassau', label: 'Nassau County' },
    { value: 'suffolk', label: 'Suffolk County' },
    { value: 'westchester', label: 'Westchester County' },
    { value: 'erie', label: 'Erie County' },
    { value: 'monroe', label: 'Monroe County' }
  ],
  CA: [
    { value: 'los-angeles', label: 'Los Angeles County' },
    { value: 'san-diego', label: 'San Diego County' },
    { value: 'orange', label: 'Orange County' },
    { value: 'riverside', label: 'Riverside County' },
    { value: 'san-bernardino', label: 'San Bernardino County' },
    { value: 'santa-clara', label: 'Santa Clara County' },
    { value: 'alameda', label: 'Alameda County' },
    { value: 'sacramento', label: 'Sacramento County' },
    { value: 'contra-costa', label: 'Contra Costa County' },
    { value: 'fresno', label: 'Fresno County' }
  ],
  TX: [
    { value: 'harris', label: 'Harris County' },
    { value: 'dallas', label: 'Dallas County' },
    { value: 'tarrant', label: 'Tarrant County' },
    { value: 'bexar', label: 'Bexar County' },
    { value: 'travis', label: 'Travis County' },
    { value: 'collin', label: 'Collin County' },
    { value: 'hidalgo', label: 'Hidalgo County' },
    { value: 'el-paso', label: 'El Paso County' },
    { value: 'fort-bend', label: 'Fort Bend County' },
    { value: 'montgomery', label: 'Montgomery County' }
  ]
};

// Función para obtener condados por estado
export function getCountiesByState(stateCode: string) {
  return COUNTIES_BY_STATE[stateCode] || [];
}