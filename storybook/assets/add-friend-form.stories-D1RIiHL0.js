import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./add-friend-form-Q5-ErqeB.js";var o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,within:u}=__STORYBOOK_MODULE_TEST__,d={title:`People/AddFriendForm`,component:a,args:{appLink:`https://jewel998.github.io/period/`,onSend:c(e=>Promise.resolve(null))},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},f={play:async({canvasElement:e,args:t})=>{let n=u(e);await l.type(n.getByLabelText(`Their Google email address`),`Ben@Example.com`),await l.click(n.getByRole(`button`,{name:`Send a request`})),await s(t.onSend).toHaveBeenCalledWith(`Ben@Example.com`),await s(await n.findByText(/ben@example.com sees it when they next sign in/)).toBeVisible(),await s(n.getByRole(`button`,{name:`Copy the app address`})).toBeVisible()}},p={args:{onSend:c(e=>Promise.resolve(`You already asked this person.`))},play:async({canvasElement:e})=>{let t=u(e);await l.type(t.getByLabelText(`Their Google email address`),`not an address`),await l.click(t.getByRole(`button`,{name:`Send a request`})),await s(await t.findByText(`Type the full address of their Google account.`)).toBeVisible(),await l.clear(t.getByLabelText(`Their Google email address`)),await l.type(t.getByLabelText(`Their Google email address`),`ben@example.com`),await l.click(t.getByRole(`button`,{name:`Send a request`})),await s(await t.findByText(`You already asked this person.`)).toBeVisible()}},m=[`Default`,`Variants`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Their Google email address"), "Ben@Example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Send a request" }));
    await expect(args.onSend).toHaveBeenCalledWith("Ben@Example.com");
    await expect(
      await canvas.findByText(/ben@example.com sees it when they next sign in/),
    ).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Copy the app address" })).toBeVisible();
  },
}`,...f.parameters?.docs?.source},description:{story:`An address, then the request. Nothing is emailed, so she is offered the app's address to pass on.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: { onSend: fn((_email: string) => Promise.resolve("You already asked this person.")) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Their Google email address"), "not an address");
    await userEvent.click(canvas.getByRole("button", { name: "Send a request" }));
    await expect(
      await canvas.findByText("Type the full address of their Google account."),
    ).toBeVisible();
    await userEvent.clear(canvas.getByLabelText("Their Google email address"));
    await userEvent.type(canvas.getByLabelText("Their Google email address"), "ben@example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Send a request" }));
    await expect(await canvas.findByText("You already asked this person.")).toBeVisible();
  },
}`,...p.parameters?.docs?.source}}}})))()}h();export{f as Default,p as Variants,m as __namedExportsOrder,d as default};