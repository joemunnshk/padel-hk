export default {
  async fetch(request, { DB }) {
    const reject = () => new Response(null, {status: 400});
    if (request.method !== "POST" || new URL(request.url).pathname !== "/click" ||
        request.headers.get("Origin") !== "https://playpadelhk.com" ||
        !/^\d{1,3}$/.test(request.headers.get("Content-Length") || "")) return reject();
    const [destination,item,extra] = (await request.text()).split("|");
    if (extra !== undefined || !/^(?:[a-z0-9-]+\.)+[a-z]{2,24}$/.test(destination) ||
        destination.length > 120 || !/^(?:padel-[1-4]|pickleball-[1-4]|beginner|other)$/.test(item || "")) return reject();
    await DB.prepare(`INSERT INTO clicks VALUES(date('now','+8 hours'),?,?,1)
      ON CONFLICT(day,destination,item) DO UPDATE SET total=total+1`)
      .bind(destination,item).run();
    return new Response(null,{status:204,headers:{"Access-Control-Allow-Origin":"https://playpadelhk.com"}});
  }
};
