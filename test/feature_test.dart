import 'package:flutter_test/flutter_test.dart';
import 'package:travel_planner/feature.dart';
void main(){
test('trip estimates',(){final r=validateEntry({'place':'Museum','day':'1','time':'10:00','cost':'300','notes':''});expect(summary([r]),'1 trip days · 300 estimated');});
}
