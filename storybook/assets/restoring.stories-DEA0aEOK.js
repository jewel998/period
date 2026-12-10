import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{d as t,u as n}from"./iframe-BDlR2zkW.js";import{n as r,t as i}from"./runtime-BBPpYFU7.js";import{t as a}from"./react-Dl6wxFMh.js";import{t as o}from"./jsx-runtime-DclU3Yl9.js";import{n as s,t as c}from"./button-xs_Qz9pn.js";import{n as l,t as u}from"./surface-CThv8Jqu.js";import{n as d,t as f}from"./async-button-CbGXGasC.js";function p({onSkip:e,problem:t,onRetry:r,offerAfterMs:i=g}){let a=(0,m.useId)(),[o,s]=(0,m.useState)(!1);return(0,m.useEffect)(()=>{let e=setTimeout(()=>s(!0),i);return()=>clearTimeout(e)},[i]),t?(0,h.jsxs)(u,{"aria-labelledby":a,className:`flex flex-col gap-3`,children:[(0,h.jsx)(`h1`,{id:a,className:`font-display text-display-sm text-primary`,children:t===`offline`?(0,h.jsx)(n,{id:`kCY2K-`}):(0,h.jsx)(n,{id:`1QtKXg`})}),(0,h.jsx)(`p`,{role:`alert`,className:`text-md text-secondary`,children:t===`offline`?(0,h.jsx)(n,{id:`GcJLDl`}):(0,h.jsx)(n,{id:`DGS6qg`})}),r&&(0,h.jsx)(f,{size:`lg`,onPress:r,children:(0,h.jsx)(n,{id:`KDw4GX`})}),(0,h.jsx)(c,{size:`lg`,color:`secondary`,onPress:e,children:(0,h.jsx)(n,{id:`5JYuvA`})})]}):(0,h.jsxs)(u,{"aria-labelledby":a,className:`flex flex-col gap-3`,children:[(0,h.jsx)(`h1`,{id:a,className:`font-display text-display-sm text-primary`,children:(0,h.jsx)(n,{id:`K47-nR`})}),(0,h.jsx)(`output`,{className:`block text-md text-secondary`,children:(0,h.jsx)(n,{id:`9MbFIg`})}),o&&(0,h.jsx)(c,{size:`lg`,color:`secondary`,onPress:e,children:(0,h.jsx)(n,{id:`5JYuvA`})})]})}var m,h,g;function _(){return(_=e((()=>{t(),d(),s(),l(),m=a(),h=o(),g=12e3})))()}var v,y,b,x,S,C,w,T,E;function D(){return(D=e((()=>{i(),_(),v=o(),r(),{expect:y,fn:b,userEvent:x,within:S}=__STORYBOOK_MODULE_TEST__,C={title:`Onboarding/Restoring`,component:p,args:{onSkip:b(),offerAfterMs:12e3},decorators:[e=>(0,v.jsx)(`main`,{className:`mx-auto flex min-h-dvh max-w-md flex-col justify-center p-4`,children:(0,v.jsx)(e,{})})]},w={args:{offerAfterMs:50},play:async({canvasElement:e,args:t})=>{let n=S(e);await y(n.getByText(/Checking your account/)).toBeVisible(),await x.click(await n.findByRole(`button`,{name:`Set up without waiting`})),await y(t.onSkip).toHaveBeenCalledTimes(1)}},T={render:e=>(0,v.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,v.jsx)(p,{...e,problem:`offline`,onRetry:b()}),(0,v.jsx)(p,{...e,problem:`unreadable`,onRetry:b()})]}),play:async({canvasElement:e})=>{let t=S(e);await y(t.getByText(`We could not reach your account`)).toBeVisible(),await y(t.getByText(`We could not read your details`)).toBeVisible(),await y(t.getAllByRole(`button`,{name:`Try again`})).toHaveLength(2)}},E=[`Default`,`Variants`],w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: { offerAfterMs: 50 },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/Checking your account/)).toBeVisible();
    await userEvent.click(await canvas.findByRole("button", { name: "Set up without waiting" }));
    await expect(args.onSkip).toHaveBeenCalledTimes(1);
  },
}`,...w.parameters?.docs?.source},description:{story:`It says what it is doing. After a long wait it offers a way to set up without the account.`,...w.parameters?.docs?.description}}},T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{
  render: (args) => (
    <div className="flex flex-col gap-4">
      <Restoring {...args} problem="offline" onRetry={fn()} />
      <Restoring {...args} problem="unreadable" onRetry={fn()} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("We could not reach your account")).toBeVisible();
    await expect(canvas.getByText("We could not read your details")).toBeVisible();
    await expect(canvas.getAllByRole("button", { name: "Try again" })).toHaveLength(2);
  },
}`,...T.parameters?.docs?.source},description:{story:`When the account cannot be used, she is told why and can try again or set up without it.`,...T.parameters?.docs?.description}}}})))()}D();export{w as Default,T as Variants,E as __namedExportsOrder,C as default};