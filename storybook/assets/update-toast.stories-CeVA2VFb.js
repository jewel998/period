import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{d as t,u as n}from"./iframe-BDlR2zkW.js";import{n as r,t as i}from"./runtime-BBPpYFU7.js";import{t as a}from"./jsx-runtime-DclU3Yl9.js";import{n as o,t as s}from"./button-xs_Qz9pn.js";import{n as c,t as l}from"./async-button-CbGXGasC.js";function u({needRefresh:e,offlineReady:t,onUpdate:r,onDismiss:i}){return!e&&!t?null:(0,d.jsx)(`div`,{className:`pointer-events-none fixed inset-x-0 top-0 z-[60] mx-auto w-full max-w-md px-4 pt-[max(0.5rem,env(safe-area-inset-top))]`,children:(0,d.jsxs)(`div`,{className:`pointer-events-auto flex flex-col gap-3 surface p-3`,children:[(0,d.jsx)(`output`,{className:`block text-md text-primary`,children:e?(0,d.jsx)(n,{id:`yxQmyH`}):(0,d.jsx)(n,{id:`08JpRs`})}),(0,d.jsxs)(`div`,{className:`flex gap-2`,children:[e&&(0,d.jsx)(l,{size:`md`,onPress:r,children:(0,d.jsx)(n,{id:`Q15keH`})}),(0,d.jsx)(s,{size:`md`,color:`secondary`,onPress:i,children:e?(0,d.jsx)(n,{id:`FIq1Ba`}):(0,d.jsx)(n,{id:`zga9sT`})})]})]})})}var d;function f(){return(f=e((()=>{t(),c(),o(),d=a()})))()}var p,m,h,g,_,v,y,b,x;function S(){return(S=e((()=>{i(),f(),p=a(),r(),{expect:m,fn:h,userEvent:g,within:_}=__STORYBOOK_MODULE_TEST__,v={title:`App/UpdateToast`,component:u,args:{needRefresh:!0,offlineReady:!1,onUpdate:h(),onDismiss:h()},decorators:[e=>(0,p.jsx)(`div`,{className:`pt-8`,children:(0,p.jsx)(e,{})})]},y={play:async({canvasElement:e,args:t})=>{let n=_(e);await m(n.getByRole(`status`)).toHaveTextContent(`A new version is ready`),await g.click(n.getByRole(`button`,{name:`Later`})),await m(t.onDismiss).toHaveBeenCalledTimes(1),await m(t.onUpdate).not.toHaveBeenCalled(),await g.click(n.getByRole(`button`,{name:`Update now`})),await m(t.onUpdate).toHaveBeenCalledTimes(1)}},b={args:{needRefresh:!1,offlineReady:!0},play:async({canvasElement:e})=>{let t=_(e);await m(t.getByRole(`status`)).toHaveTextContent(`works without a connection`),await m(t.queryByRole(`button`,{name:`Update now`})).toBeNull(),await m(t.getByRole(`button`,{name:`OK`})).toBeVisible()}},x=[`Default`,`Variants`],y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("A new version is ready");
    await userEvent.click(canvas.getByRole("button", { name: "Later" }));
    await expect(args.onDismiss).toHaveBeenCalledTimes(1);
    await expect(args.onUpdate).not.toHaveBeenCalled();
    await userEvent.click(canvas.getByRole("button", { name: "Update now" }));
    await expect(args.onUpdate).toHaveBeenCalledTimes(1);
  },
}`,...y.parameters?.docs?.source},description:{story:`A waiting version asks first: "Update now" reloads, "Later" keeps the page as it is. Turn on "offlineReady" to
see the one-time note that the app now works without a connection, and turn both off to see nothing at all.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: { needRefresh: false, offlineReady: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status")).toHaveTextContent("works without a connection");
    await expect(canvas.queryByRole("button", { name: "Update now" })).toBeNull();
    await expect(canvas.getByRole("button", { name: "OK" })).toBeVisible();
  },
}`,...b.parameters?.docs?.source},description:{story:`The one-time note after the first visit, and nothing when there is nothing to say.`,...b.parameters?.docs?.description}}}})))()}S();export{y as Default,b as Variants,x as __namedExportsOrder,v as default};