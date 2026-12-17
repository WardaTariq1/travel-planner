import test from 'node:test';
import assert from 'node:assert/strict';
import {execute} from '../server.mjs';
test('provider configuration required',async()=>{await assert.rejects(execute({task:'meeting',text:'Notes'},{env:{}}),{status:503});});
test('model response and request shape',async()=>{let request;const response=await execute({task:'travel',text:'Three days'},{env:{AI_BASE_URL:'https://example.test/v1',AI_API_KEY:'fixture',AI_MODEL:'test'},fetcher:async(url,options)=>{request=JSON.parse(options.body);return Response.json({choices:[{message:{content:'Suggested itinerary'}}]});}});assert.equal(response.reply,'Suggested itinerary');assert.equal(request.model,'test');assert.equal(request.messages[1].content[0].text,'Three days');});
