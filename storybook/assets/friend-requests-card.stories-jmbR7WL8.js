import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./friend-requests-card-CnFqdTDZ.js";var o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,within:u}=__STORYBOOK_MODULE_TEST__,d={title:`People/FriendRequestsCard`,component:a,args:{incoming:[{id:`r1`,name:`Ben`,avatar:{class:`animal`,character:`fox`},email:`ben@example.com`}],outgoing:[{id:`r2`,email:`cai@example.com`}],onAccept:c(),onDecline:c(),onBlock:c(),onCancel:c()},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},f={play:async({canvasElement:e,args:t})=>{let n=u(e);await s(n.getByText(`ben@example.com`)).toBeVisible(),await l.click(n.getByRole(`button`,{name:`Accept Ben`})),await s(t.onAccept).toHaveBeenCalledWith(`r1`),await l.click(n.getByRole(`button`,{name:`Block Ben`})),await s(t.onBlock).toHaveBeenCalledWith(`r1`),await l.click(n.getByRole(`button`,{name:`Take back the request to cai@example.com`})),await s(t.onCancel).toHaveBeenCalledWith(`r2`)}},p=[`Default`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("ben@example.com")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Accept Ben" }));
    await expect(args.onAccept).toHaveBeenCalledWith("r1");
    await userEvent.click(canvas.getByRole("button", { name: "Block Ben" }));
    await expect(args.onBlock).toHaveBeenCalledWith("r1");
    await userEvent.click(
      canvas.getByRole("button", { name: "Take back the request to cai@example.com" }),
    );
    await expect(args.onCancel).toHaveBeenCalledWith("r2");
  },
}`,...f.parameters?.docs?.source},description:{story:`Who asked, with their address, and three answers. A request she sent can be taken back.`,...f.parameters?.docs?.description}}}})))()}m();export{f as Default,p as __namedExportsOrder,d as default};