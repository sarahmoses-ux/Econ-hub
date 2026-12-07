export type Indicator = {
  id: string
  label: string
  group: string
  unit: string
  definition: string
} & ({ source: 'world-bank'; code: string; divisor?: number }
  | { source: 'cbn'; feed: string; valueKey: string; dateKey: string; frequency: string })

export const indicators: Indicator[] = [
  { id: 'exchange', label: 'Official naira–dollar rate', group: 'Markets and money', unit: '₦ per US$1', source: 'cbn', feed: 'GetAllNFEM_Rates', valueKey: 'weightedAvgRate', dateKey: 'ratedate', frequency: 'Trading days', definition: 'The CBN’s volume-weighted Nigerian Foreign Exchange Market rate. A higher quote means it takes more naira to buy one dollar.' },
  { id: 'mpr', label: 'Monetary policy rate', group: 'Markets and money', unit: '%', source: 'cbn', feed: 'GetAllMoneyMarketIndicators', valueKey: 'mpr', dateKey: 'period', frequency: 'Monthly series', definition: 'The central bank’s policy rate. It influences financing conditions, while banks’ lending rates can differ.' },
  { id: 'overnight', label: 'Overnight financing rate', group: 'Markets and money', unit: '%', source: 'cbn', feed: 'GetAllNOF_Rates', valueKey: 'nofr', dateKey: 'ratedate', frequency: 'Trading days', definition: 'A benchmark for overnight funding in Nigeria’s money market.' },
  { id: 'treasury', label: '91-day Treasury bill rate', group: 'Markets and money', unit: '%', source: 'cbn', feed: 'GetSecurities_NTB_TOP', valueKey: 'rate', dateKey: 'auctionDate', frequency: 'Auction releases', definition: 'The rate reported by the CBN for the latest 91-day Treasury bill auction.' },
  { id: 'lending', label: 'Prime lending rate', group: 'Markets and money', unit: '%', source: 'cbn', feed: 'GetAllMoneyMarketIndicators', valueKey: 'primeLending', dateKey: 'period', frequency: 'Monthly series', definition: 'The prime lending rate reported in the CBN’s money market indicators.' },
  { id: 'inflation', label: 'Consumer price inflation', group: 'Prices and growth', unit: '%', source: 'world-bank', code: 'FP.CPI.TOTL.ZG', definition: 'The annual percentage change in the cost of a representative consumer basket. A lower positive rate means prices are increasing more slowly.' },
  { id: 'cpi', label: 'Consumer price index', group: 'Prices and growth', unit: 'index (2010 = 100)', source: 'world-bank', code: 'FP.CPI.TOTL', definition: 'The price of a representative consumer basket relative to its base year. The index measures a price level and inflation measures its rate of change.' },
  { id: 'gdp', label: 'Real GDP growth', group: 'Prices and growth', unit: '%', source: 'world-bank', code: 'NY.GDP.MKTP.KD.ZG', definition: 'Annual growth in economic output after adjusting for changes in prices.' },
  { id: 'gdp-per-capita', label: 'Real GDP per person', group: 'Prices and growth', unit: 'constant 2015 US$', source: 'world-bank', code: 'NY.GDP.PCAP.KD', definition: 'Price-adjusted economic output divided by population. It does not show how income is distributed.' },
  { id: 'agriculture', label: 'Agriculture share of GDP', group: 'Sectors and trade', unit: '% of GDP', source: 'world-bank', code: 'NV.AGR.TOTL.ZS', definition: 'Value added in agriculture, forestry, and fishing as a share of the economy. Connect it to the primary sector in ECO 205.' },
  { id: 'manufacturing', label: 'Manufacturing share of GDP', group: 'Sectors and trade', unit: '% of GDP', source: 'world-bank', code: 'NV.IND.MANF.ZS', definition: 'Manufacturing value added as a share of output. It covers one part of the secondary sector studied in ECO 205.' },
  { id: 'services', label: 'Services share of GDP', group: 'Sectors and trade', unit: '% of GDP', source: 'world-bank', code: 'NV.SRV.TOTL.ZS', definition: 'Services value added as a share of GDP. Compare it with agriculture and manufacturing to study economic structure.' },
  { id: 'exports', label: 'Merchandise exports', group: 'Sectors and trade', unit: 'billion current US$', source: 'world-bank', code: 'TX.VAL.MRCH.CD.WT', divisor: 1e9, definition: 'The value of goods exported abroad, expressed in billions of current US dollars.' },
  { id: 'imports', label: 'Merchandise imports', group: 'Sectors and trade', unit: 'billion current US$', source: 'world-bank', code: 'TM.VAL.MRCH.CD.WT', divisor: 1e9, definition: 'The value of goods imported from abroad, expressed in billions of current US dollars.' },
  { id: 'reserves', label: 'Total reserves including gold', group: 'Sectors and trade', unit: 'billion current US$', source: 'world-bank', code: 'FI.RES.TOTL.CD', divisor: 1e9, definition: 'International reserve assets, including monetary gold, expressed in billions of current US dollars.' },
  { id: 'unemployment', label: 'Unemployment', group: 'People and work', unit: '% of labour force', source: 'world-bank', code: 'SL.UEM.TOTL.ZS', definition: 'The annual ILO modelled measure of unemployment. Its methodology can differ from Nigeria’s survey releases.' },
  { id: 'participation', label: 'Labour force participation', group: 'People and work', unit: '% of population aged 15+', source: 'world-bank', code: 'SL.TLF.CACT.ZS', definition: 'An ILO modelled estimate of the share of people aged 15 and over who are employed or actively looking for work.' },
  { id: 'population', label: 'Population', group: 'People and work', unit: 'million people', source: 'world-bank', code: 'SP.POP.TOTL', divisor: 1e6, definition: 'The estimated total population. Compare its growth with output to understand changes in GDP per person.' },
  { id: 'electricity', label: 'Access to electricity', group: 'People and work', unit: '% of population', source: 'world-bank', code: 'EG.ELC.ACCS.ZS', definition: 'The estimated share of people with access to electricity. Access alone says little about reliability or cost.' },
]
