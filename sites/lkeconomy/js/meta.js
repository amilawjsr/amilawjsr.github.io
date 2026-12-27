/* Names, plain-language explanations and formats for every country and indicator. */
window.COUNTRY={lka:'Sri Lanka',ind:'India',pak:'Pakistan',bgd:'Bangladesh',npl:'Nepal',btn:'Bhutan',mdv:'Maldives',afg:'Afghanistan',
  sgp:'Singapore',mys:'Malaysia',tha:'Thailand',vnm:'Vietnam',idn:'Indonesia',phl:'Philippines',kor:'South Korea',chn:'China'};
window.SOUTH=['ind','pak','bgd','npl','btn','mdv','afg'];
window.EAST=['sgp','mys','tha','vnm','idn','phl','kor','chn'];
{
const n=(v,d=0)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const neg=(v,s)=>(v<0?'−':'')+s;
const pct=v=>neg(v,n(Math.abs(v),1)+'%');
const usd=v=>'$'+n(v);
const bn=v=>'$'+(v>=1000?n(v/1000,1)+' trillion':n(v,v<10?1:0)+' billion');
window.FMT={n,pct,usd,bn};
window.LABEL=m=>m.name+(m.unit?', '+(m.f===pct?'% ':'')+m.unit:'');
/* good: 1 = higher is better, -1 = lower is better, 0 = neither */
window.META={
 income:{g:'Living standards',name:'Income per person (real)',f:usd,good:1,say:'What the average person’s share of the economy can buy, in 2021 US prices. Inflation and local prices are already taken out, so 1950 and today can be compared.'},
 gdppc:{g:'Living standards',name:'GDP per person (US dollars)',f:usd,good:1,say:'Slice the whole economy equally between everyone and convert to dollars. This is one slice.'},
 gdp:{g:'Size and speed',name:'Size of the economy',f:bn,good:0,say:'The price tag of everything made and every service sold in one year.'},
 growth:{g:'Size and speed',name:'Economic growth',f:pct,good:1,say:'How much bigger (or smaller) the economy got compared with the year before. Think of the speedometer, not the distance travelled.'},
 invest:{g:'Size and speed',name:'Investment',f:pct,good:1,unit:'of GDP',say:'The share of income spent on roads, machines and buildings instead of being used up. It is the seed kept back for next season.'},
 inflation:{g:'Prices',name:'Inflation',f:pct,good:0,say:'How fast the price of a normal shopping basket rises in a year. At 10%, a Rs 1,000 bag costs Rs 1,100 next year.'},
 fx:{g:'Prices',name:'Local money for one US dollar',f:v=>n(v,v<100?2:0),good:0,say:'How much local money it takes to buy one dollar. Levels cannot be compared between countries; only the direction matters.'},
 govdebt:{g:'Government money',name:'Government debt',f:pct,good:-1,unit:'of GDP',say:'Everything the government owes, set against one full year of the country’s income.'},
 revenue:{g:'Government money',name:'Government revenue',f:pct,good:1,unit:'of GDP',say:'The share of the nation’s income that reaches the government, mostly as tax. It is the state’s salary.'},
 interest:{g:'Government money',name:'Interest bill',f:pct,good:-1,unit:'of revenue',say:'Out of every 100 rupees the government collects, how many go straight to interest.'},
 defence:{g:'Government money',name:'Military spending',f:pct,good:0,unit:'of GDP',say:'The share of national income spent on the armed forces.'},
 exports:{g:'Trade and dollars',name:'Exports',f:pct,good:1,unit:'of GDP',say:'What the country sells to the world, goods and services together. This is how a country earns dollars.'},
 imports:{g:'Trade and dollars',name:'Imports',f:pct,good:0,unit:'of GDP',say:'What the country buys from the world: fuel, medicine, machines, cars.'},
 ca:{g:'Trade and dollars',name:'Current account balance',f:pct,good:1,unit:'of GDP',say:'Dollars in minus dollars out in a year, before borrowing. Below zero means living on credit or savings.'},
 months:{g:'Trade and dollars',name:'Reserves in months of imports',f:v=>n(v,1)+' months',good:1,say:'If dollar income stopped today, how many months of shopping could the national savings jar pay for? Three is the usual safety line.'},
 reserves:{g:'Trade and dollars',name:'Foreign reserves',f:bn,good:0,say:'The national savings jar of dollars and gold.'},
 remitgdp:{g:'Trade and dollars',name:'Money sent home by workers abroad',f:pct,good:0,unit:'of GDP',say:'What migrant workers send to their families, compared with the whole economy.'},
 remit:{g:'Trade and dollars',name:'Money sent home, in dollars',f:bn,good:0,say:'The dollars migrant workers send home in a year.'},
 fdi:{g:'Trade and dollars',name:'Foreign investment',f:pct,good:1,unit:'of GDP',say:'New money from foreign companies building factories, hotels and offices here.'},
 extdebt:{g:'Trade and dollars',name:'Foreign debt',f:pct,good:-1,unit:'of national income',say:'Everything the country, public and private, owes to foreigners.'},
 manuf:{g:'Trade and dollars',name:'Factory goods in exports',f:pct,good:1,unit:'of goods exports',say:'How much of what is sold abroad comes from factories instead of fields.'},
 agri:{g:'Work',name:'Farming in the economy',f:pct,good:0,unit:'of GDP',say:'The share of income that comes from farms, forests and fishing.'},
 agrijobs:{g:'Work',name:'People working in farming',f:pct,good:0,unit:'of jobs',say:'The share of workers whose job is farming or fishing.'},
 unemp:{g:'Work',name:'Unemployment',f:pct,good:-1,unit:'of workforce',say:'People who want a job and are looking but cannot find one.'},
 youth:{g:'Work',name:'Youth unemployment',f:pct,good:-1,unit:'of those aged 15 to 24',say:'The same measure, for young people only.'},
 women:{g:'Work',name:'Women in the workforce',f:pct,good:1,unit:'of women 15+',say:'The share of women who have a job or are looking for one.'},
 life:{g:'People',name:'Life expectancy',f:v=>n(v,1)+' years',good:1,say:'How long a baby born that year would live if conditions stayed the same.'},
 child:{g:'People',name:'Child deaths',f:v=>n(v,1),good:-1,unit:'per 1,000 births',say:'Of every 1,000 babies born, how many die before turning five.'},
 births:{g:'People',name:'Births per woman',f:v=>n(v,1),good:0,say:'The average number of children per woman. About 2.1 keeps a population steady.'},
 pop:{g:'People',name:'Population',f:v=>n(v,1)+' million',good:0,say:'How many people live in the country.'},
 old:{g:'People',name:'People aged 65 and over',f:pct,good:0,unit:'of population',say:'The share of the population at or past retirement age.'},
 urban:{g:'People',name:'People living in towns and cities',f:pct,good:0,unit:'of population',say:'The share living in areas officially counted as urban. Sri Lanka’s definition is narrow, so its real figure is probably higher.'},
 literacy:{g:'People',name:'Adults who can read and write',f:pct,good:1,say:'The share of people aged 15 and over who can read and write a simple sentence.'},
 college:{g:'People',name:'Enrolment after school',f:pct,good:1,unit:'of the age group',say:'Students in university and similar courses compared with the number of people of that age. It can pass 100% when older people enrol.'},
 internet:{g:'People',name:'Internet users',f:pct,good:1,unit:'of population',say:'The share of people who went online in the last three months.'},
 power:{g:'People',name:'Homes with electricity',f:pct,good:1,unit:'of population',say:'The share of people with electricity at home.'},
 poverty:{g:'People',name:'Poverty',f:pct,good:-1,unit:'below $4.20 a day',say:'The share living on less than $4.20 a day, the World Bank’s line for lower-middle-income countries. Survey years differ widely.'},
 gini:{g:'People',name:'Inequality (Gini index)',f:v=>n(v,1),good:-1,say:'0 would mean everyone has the same; 100 would mean one person has everything.'}
};
}
