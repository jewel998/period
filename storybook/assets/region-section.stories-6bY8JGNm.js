import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./pick-option-M0hMAfjW.js";import{n as s,t as c}from"./region-section-DIEwmrri.js";var l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),l=r(),o(),s(),u=i(),t(),{expect:d,fn:f}=__STORYBOOK_MODULE_TEST__,p={title:`Settings/RegionSection`,component:c,args:{weekStart:null,onWeekStart:f(),lang:null,languages:[{id:`en`,nativeName:`English`},{id:`hi`,nativeName:`हिन्दी`},{id:`bn`,nativeName:`বাংলা`}],onLang:f()},decorators:[e=>(0,u.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,u.jsx)(e,{})})],render:function(e){let[t,n]=(0,l.useState)(e.weekStart),[r,i]=(0,l.useState)(e.lang);return(0,u.jsx)(c,{...e,lang:r,onLang:t=>{i(t),e.onLang(t)},weekStart:t,onWeekStart:t=>{n(t),e.onWeekStart(t)}})}},m={play:async({canvasElement:e,args:t})=>{await a(e,`Language`,`हिन्दी`),await d(t.onLang).toHaveBeenLastCalledWith(`hi`),await a(e,`Language`,`System`),await d(t.onLang).toHaveBeenLastCalledWith(null),await a(e,`The week starts on`,`Sunday`),await d(t.onWeekStart).toHaveBeenLastCalledWith(7),await a(e,`The week starts on`,`Language default`),await d(t.onWeekStart).toHaveBeenLastCalledWith(null)}},h=[`Default`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    // Each language is written in itself, and picking one hands its id over.
    await pickOption(canvasElement, "Language", "हिन्दी");
    await expect(args.onLang).toHaveBeenLastCalledWith("hi");
    await pickOption(canvasElement, "Language", "System");
    await expect(args.onLang).toHaveBeenLastCalledWith(null);
    await pickOption(canvasElement, "The week starts on", "Sunday");
    await expect(args.onWeekStart).toHaveBeenLastCalledWith(7);
    await pickOption(canvasElement, "The week starts on", "Language default");
    await expect(args.onWeekStart).toHaveBeenLastCalledWith(null);
  },
}`,...m.parameters?.docs?.source},description:{story:`The language and the first day of the week follow the device until she picks, and "System" or "Language default" goes back.`,...m.parameters?.docs?.description}}}})))()}g();export{m as Default,h as __namedExportsOrder,p as default};