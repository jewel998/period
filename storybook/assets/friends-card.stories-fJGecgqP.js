import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./friends-card-9sPnh8bd.js";var o,s,c,l,u,d,f,p,m,h;function g(){return(g=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,within:u}=__STORYBOOK_MODULE_TEST__,d=Date.UTC(2026,11,9,10,0,0),f={title:`People/FriendsCard`,component:a,args:{nowMs:d,friends:[{id:`ben`,identity:{displayName:`Ben`,avatar:{class:`animal`,character:`fox`}},presence:{lastSeenMs:d-6e4,mood:`happy`,moodAtMs:d-6e4}},{id:`cai`,identity:{displayName:`Cai`,avatar:{class:`animal`,character:`owl`}},presence:null}],seeMood:!0,appearOffline:!1,onAdd:c(),onRemove:c(),onSeeMood:c(),onAppearOffline:c()},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},p={play:async({canvasElement:e,args:t})=>{let n=u(e);await s(n.getByLabelText(`Ben, online, Happy`)).toBeVisible(),await s(n.getByLabelText(`Cai, offline`)).toBeVisible(),await l.click(n.getByRole(`button`,{name:`Remove Cai`})),await s(t.onRemove).toHaveBeenCalledWith(`cai`),await l.click(n.getByRole(`checkbox`,{name:`Appear offline`})),await s(t.onAppearOffline).toHaveBeenCalledWith(!0)}},m={render:e=>(0,o.jsx)(a,{...e,friends:[],seeMood:!1,appearOffline:!0,waiting:2}),play:async({canvasElement:e})=>{let t=u(e);await s(t.getByText(/No friends yet/)).toBeVisible(),await s(t.getByText(`2 friends will show here when they open the app.`)).toBeVisible(),await s(t.getByRole(`checkbox`,{name:`Friends can see my mood`})).not.toBeChecked()}},h=[`Default`,`Variants`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByLabelText("Ben, online, Happy")).toBeVisible();
    await expect(canvas.getByLabelText("Cai, offline")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Remove Cai" }));
    await expect(args.onRemove).toHaveBeenCalledWith("cai");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Appear offline" }));
    await expect(args.onAppearOffline).toHaveBeenCalledWith(true);
  },
}`,...p.parameters?.docs?.source},description:{story:`Friends in a row, the two switches, and a way to remove each one. An online friend shows their mood.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  render: (args) => (
    <FriendsCard {...args} friends={[]} seeMood={false} appearOffline waiting={2} />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(/No friends yet/)).toBeVisible();
    await expect(
      canvas.getByText("2 friends will show here when they open the app."),
    ).toBeVisible();
    await expect(
      canvas.getByRole("checkbox", { name: "Friends can see my mood" }),
    ).not.toBeChecked();
  },
}`,...m.parameters?.docs?.source}}}})))()}g();export{p as Default,m as Variants,h as __namedExportsOrder,f as default};