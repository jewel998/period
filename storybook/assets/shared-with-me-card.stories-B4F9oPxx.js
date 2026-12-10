import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./shared-with-me-card-NtJFsQ2E.js";var o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,within:u}=__STORYBOOK_MODULE_TEST__,d={title:`People/SharedWithMeCard`,component:a,args:{name:`Asha`,avatar:{class:`animal`,character:`fox`},lines:[`Their next period is likely Dec 28 – Jan 1.`,`Their period is a few days away.`],onOpenCalendar:c(),onLeave:c()},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},f={play:async({canvasElement:e,args:t})=>{let n=u(e);await s(n.getByText(`Their period is a few days away.`)).toBeVisible(),await l.click(n.getByRole(`button`,{name:`See their calendar for Asha`})),await s(t.onOpenCalendar).toHaveBeenCalledTimes(1),await l.click(n.getByRole(`button`,{name:`Stop seeing Asha's cycle`})),await s(t.onLeave).toHaveBeenCalledTimes(1)}},p={args:{lines:[],avatar:null,onOpenCalendar:void 0},play:async({canvasElement:e})=>{let t=u(e);await s(t.getByText(`Nothing to show right now.`)).toBeVisible(),await s(t.queryByRole(`button`,{name:/calendar/})).toBeNull()}},m=[`Default`,`Variants`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Their period is a few days away.")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "See their calendar for Asha" }));
    await expect(args.onOpenCalendar).toHaveBeenCalledTimes(1);
    await userEvent.click(canvas.getByRole("button", { name: "Stop seeing Asha's cycle" }));
    await expect(args.onLeave).toHaveBeenCalledTimes(1);
  },
}`,...f.parameters?.docs?.source},description:{story:`Someone's name and avatar, what they chose to show in words, and a way to stop seeing it.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { lines: [], avatar: null, onOpenCalendar: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Nothing to show right now.")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: /calendar/ })).toBeNull();
  },
}`,...p.parameters?.docs?.source},description:{story:`With nothing shared it says so, there is no calendar to open, and an avatar that could not be read is left out.`,...p.parameters?.docs?.description}}}})))()}h();export{f as Default,p as Variants,m as __namedExportsOrder,d as default};