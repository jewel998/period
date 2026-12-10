import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./range-stepper-RnlOdU3-.js";function s({start:e}){let[t,n]=(0,c.useState)(e);return(0,l.jsx)(o,{label:`Days between periods`,value:t,onChange:n,min:15,max:120})}var c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),c=r(),a(),l=i(),t(),{expect:u,userEvent:d,within:f}=__STORYBOOK_MODULE_TEST__,p={title:`UI/RangeStepper`,component:o,args:{label:`Days between periods`,value:{shortest:24,usual:28,longest:38},onChange:()=>{},min:15,max:120},decorators:[e=>(0,l.jsx)(`div`,{className:`w-80 p-4`,children:(0,l.jsx)(e,{})})]},m={render:()=>(0,l.jsx)(s,{start:{shortest:24,usual:28,longest:38}}),play:async({canvasElement:e})=>{let t=f(e),n=e=>t.getByRole(`group`,{name:new RegExp(e)}),r=t.getByRole(`textbox`,{name:`Shortest`}),i=t.getByRole(`textbox`,{name:`Usual`});await d.click(t.getByRole(`button`,{name:`Increase Usual`})),await u(i).toHaveValue(`29 days`);for(let e=0;e<8;e+=1)await d.click(t.getByRole(`button`,{name:`Increase Shortest`}));await u(r).toHaveValue(`32 days`),await u(i).toHaveValue(`32 days`),await u(n(`Days between periods`)).toBeVisible()}},h=[`Default`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: () => <Demo start={{ shortest: 24, usual: 28, longest: 38 }} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = (name: string) => canvas.getByRole("group", { name: new RegExp(name) });
    const shortest = canvas.getByRole("textbox", { name: "Shortest" });
    const usual = canvas.getByRole("textbox", { name: "Usual" });
    await userEvent.click(canvas.getByRole("button", { name: "Increase Usual" }));
    await expect(usual).toHaveValue("29 days");
    for (let i = 0; i < 8; i += 1) {
      await userEvent.click(canvas.getByRole("button", { name: "Increase Shortest" }));
    }
    await expect(shortest).toHaveValue("32 days");
    await expect(usual).toHaveValue("32 days");
    await expect(field("Days between periods")).toBeVisible();
  },
}`,...m.parameters?.docs?.source},description:{story:`Press plus and minus, or type. Raising "Shortest" past "Usual" pushes "Usual" up, and lowering "Longest" below
"Usual" pulls it down, so the order always holds. The buttons stop at the limits.`,...m.parameters?.docs?.description}}}})))()}g();export{m as Default,h as __namedExportsOrder,p as default};