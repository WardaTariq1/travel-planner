class FieldSpec{
 final String key,label,hint;final bool numeric;
 const FieldSpec(this.key,this.label,this.hint,[this.numeric=false]);
}
String requiredField(Map<String,String> m,String key){final value=m[key]?.trim()??'';if(value.isEmpty)throw Exception('$key is required');return value;}
double positive(Map<String,String> m,String key,{bool allowZero=false}){final n=double.tryParse(requiredField(m,key));if(n==null||!n.isFinite||n<0||(!allowZero&&n==0))throw Exception('Enter a valid $key');return n;}

const appTitle='RouteCraft';const appSubtitle='YOUR ITINERARY';const task='travel';const formTitle='Add itinerary stop';const historyTitle='Saved stops';const imageEnabled=false;
const assistantHint='Describe your destination, dates, budget, interests and travel constraints. Generate an itinerary, then save selected stops. Verify opening times and travel prices independently.';
const featureFields=[FieldSpec('place','Place or activity','Museum'),FieldSpec('day','Trip day','1',true),FieldSpec('time','Time or duration','10:00'),FieldSpec('cost','Estimated cost','1000',true),FieldSpec('notes','Notes','Booking link / transportation')];
Map<String,String> validateEntry(Map<String,String> m){requiredField(m,'place');final day=positive(m,'day');if(day!=day.truncate()||day>365)throw Exception('Day must be an integer from 1 to 365');requiredField(m,'time');positive(m,'cost',allowZero:true);return m;}
String summary(List<Map<String,String>> rows){final d=rows.map((r)=>r['day']).toSet().length;final cost=rows.fold<double>(0,(a,b)=>a+double.parse(b['cost']!));return '$d trip days · ${cost.toStringAsFixed(0)} estimated';}
String entryTitle(Map<String,String> r)=>'Day ${r['day']} · ${r['place']}';
String entryDetails(Map<String,String> r)=>"${r['time']} · Est. ${r['cost']} · ${r['notes']}";
String assistantContext(List<Map<String,String>> rows)=>([...rows]..sort((a,b)=>int.parse(a['day']!).compareTo(int.parse(b['day']!)))).map((r)=>'${entryTitle(r)}: ${entryDetails(r)}').join('\n');
