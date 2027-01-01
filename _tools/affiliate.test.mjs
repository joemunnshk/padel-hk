import test from "node:test";
import assert from "node:assert/strict";
import { buyingGuide, shoppingPages } from "../gear.js";
import { outbound } from "../outbound.js";
import worker from "./clicks/worker.mjs";

test("all locales disclose each eBay search and keep Selkirk direct", () => {
  for (let i=0;i<5;i++) {
    const l = (...args) => args[i];
    const pages = shoppingPages(l);
    for (const html of [buyingGuide("padel",l),buyingGuide("pickleball",l), ...Object.values(pages)]) {
      assert.doesNotMatch(html,/undefined/);
      for (const card of html.match(/<article>.*?<\/article>/gs)) {
        assert.match(card,/campid=5339272604&amp;customid=rally852-/);
        assert.match(card,/rel="sponsored noopener".*?<p class="caption">[^<]*eBay/);
      }
    }
    assert.doesNotMatch(pages["padel-rackets-under-1000"],/Vertex|Metalbone/);
    assert.match(pages["pickleball-paddle-guide"],/asia.selkirk.com\/en-hk\/products/);
  }
});

test("only the destination and item reach the counter", async t => {
  globalThis.location = {hostname:"playpadelhk.com"};
  const fetch = t.mock.method(globalThis,"fetch",async () => {});
  const link = {protocol:"https:",hostname:"www.ebay.com",href:"https://www.ebay.com/?secret",dataset:{item:"padel-1"}};
  const event = {button:0,type:"click",target:{closest:()=>link}};
  outbound(event);
  outbound({...event,defaultPrevented:true});
  outbound({...event,type:"auxclick",button:2});
  link.hostname = location.hostname;
  outbound(event);
  assert.equal(fetch.mock.callCount(),1);
  const [url,options] = fetch.mock.calls[0].arguments;
  assert.equal(options.body,"www.ebay.com|padel-1");
  assert.equal(options.referrerPolicy,"no-referrer");
  const request = body => new Request(url,{...options,body,headers:{Origin:"https://playpadelhk.com","Content-Length":String(body.length)}});
  assert.equal((await worker.fetch(request("www.ebay.com/?secret|other"),{})).status,400);
  const DB = {prepare:()=>({bind:(...args)=>({run:()=>assert.deepEqual(args,["www.ebay.com","padel-1"])})})};
  assert.equal((await worker.fetch(request(options.body),{DB})).status,204);
});
