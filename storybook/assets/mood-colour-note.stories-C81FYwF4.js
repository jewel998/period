import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./mood-colour-note-CHJHAtWW.js";var o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,within:u}=__STORYBOOK_MODULE_TEST__,d={title:`Today/MoodColourNote`,component:a,args:{resting:!1,onNotToday:c(),onUseMood:c()},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},f={play:async({canvasElement:e,args:t})=>{let n=u(e);await l.click(n.getByRole(`button`,{name:`Not today`})),await s(t.onNotToday).toHaveBeenCalledTimes(1)}},p={args:{resting:!0},play:async({canvasElement:e,args:t})=>{let n=u(e);await s(n.getByText(`Your own colours are on until tomorrow.`)).toBeVisible(),await l.click(n.getByRole(`button`,{name:`Use mood colours`})),await s(t.onUseMood).toHaveBeenCalledTimes(1)}},m=[`Default`,`Variants`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Not today" }));
    await expect(args.onNotToday).toHaveBeenCalledTimes(1);
  },
}`,...f.parameters?.docs?.source},description:{story:`One tap puts her own colours back for today, and once they are back, one tap returns the mood colours.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { resting: true },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Your own colours are on until tomorrow.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Use mood colours" }));
    await expect(args.onUseMood).toHaveBeenCalledTimes(1);
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{f as Default,p as Variants,m as __namedExportsOrder,d as default};