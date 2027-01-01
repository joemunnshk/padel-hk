export const languages = {en:"", zh:"zh/", "zh-CN":"zh-cn/", ja:"ja/", es:"es/"};
export const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
export const picklePath = c => "pickleball/" + slug(c.name) + "/";
