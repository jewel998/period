import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./support-signal-card-BGMe5bmN.js";var o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,within:u}=__STORYBOOK_MODULE_TEST__,d={title:`People/SupportSignalCard`,component:a,args:{count:2,sent:!1,onSend:c(()=>Promise.resolve(!0)),onWithdraw:c(()=>Promise.resolve(!0))},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},f={play:async({canvasElement:e,args:t})=>{let n=u(e);await l.click(n.getByRole(`button`,{name:`Tell 2 people`})),await s(t.onSend).toHaveBeenCalledOnce()}},p={args:{sent:!0,onWithdraw:c(()=>Promise.resolve(!1))},play:async({canvasElement:e,args:t})=>{let n=u(e);await l.click(n.getByRole(`button`,{name:`Take it back`})),await s(t.onWithdraw).toHaveBeenCalledOnce(),await s(await n.findByRole(`alert`)).toBeVisible()}},m=[`Default`,`Variants`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Tell 2 people" }));
    await expect(args.onSend).toHaveBeenCalledOnce();
  },
}`,...f.parameters?.docs?.source},description:{story:`One tap tells the people who have it on. No reason goes with it.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { sent: true, onWithdraw: fn(() => Promise.resolve(false)) },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Take it back" }));
    await expect(args.onWithdraw).toHaveBeenCalledOnce();
    await expect(await canvas.findByRole("alert")).toBeVisible();
  },
}`,...p.parameters?.docs?.source},description:{story:`After it is sent it can be taken back. A failure is said in words.`,...p.parameters?.docs?.description}}}})))()}h();export{f as Default,p as Variants,m as __namedExportsOrder,d as default};