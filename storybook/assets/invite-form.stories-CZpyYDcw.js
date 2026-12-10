import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./invite-form-73sEQ4Qz.js";var o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,waitFor:u,within:d}=__STORYBOOK_MODULE_TEST__,f={title:`People/InviteForm`,component:a,args:{onCreate:c(async()=>null)},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},p={play:async({canvasElement:e,args:t})=>{let n=d(e);await s(n.getByRole(`checkbox`,{name:`My fertile days`})).not.toBeChecked(),await s(n.getByRole(`checkbox`,{name:`When my period is likely`})).toBeChecked(),await l.click(n.getByRole(`button`,{name:`Make an invite link`})),await s(await n.findByText(`Type the full address of their Google account.`)).toBeVisible(),await s(t.onCreate).not.toHaveBeenCalled(),await l.type(n.getByLabelText(`Their Google email address`),`ben@example.com`),await l.type(n.getByLabelText(`What you call them`),`Ben`),await l.click(n.getByRole(`checkbox`,{name:`Where I am in my cycle`})),await l.click(n.getByRole(`checkbox`,{name:`My fertile days`})),await s(n.getByRole(`checkbox`,{name:`My fertile days`})).toBeChecked(),await l.click(n.getByRole(`button`,{name:`Make an invite link`})),await u(()=>s(t.onCreate).toHaveBeenCalledWith({email:`ben@example.com`,role:`partner`,scopes:[`support-signal`,`period-window`,`phase`,`fertility-window`],label:`Ben`}))}},m=[`Default`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("checkbox", { name: "My fertile days" })).not.toBeChecked();
    await expect(canvas.getByRole("checkbox", { name: "When my period is likely" })).toBeChecked();

    await userEvent.click(canvas.getByRole("button", { name: "Make an invite link" }));
    await expect(
      await canvas.findByText("Type the full address of their Google account."),
    ).toBeVisible();
    await expect(args.onCreate).not.toHaveBeenCalled();

    await userEvent.type(canvas.getByLabelText("Their Google email address"), "ben@example.com");
    await userEvent.type(canvas.getByLabelText("What you call them"), "Ben");
    await userEvent.click(canvas.getByRole("checkbox", { name: "Where I am in my cycle" }));
    // The fertile days are one more box. Ticking it asks for nothing else.
    await userEvent.click(canvas.getByRole("checkbox", { name: "My fertile days" }));
    await expect(canvas.getByRole("checkbox", { name: "My fertile days" })).toBeChecked();
    await userEvent.click(canvas.getByRole("button", { name: "Make an invite link" }));
    await waitFor(() =>
      expect(args.onCreate).toHaveBeenCalledWith({
        email: "ben@example.com",
        role: "partner",
        scopes: ["support-signal", "period-window", "phase", "fertility-window"],
        label: "Ben",
      }),
    );
  },
}`,...p.parameters?.docs?.source},description:{story:`Inviting someone: their Google address, what she calls them, how they are related and what they can see. The
fertile days are never ticked to begin with, and ticking the phase ticks the period window it needs. An address that
is not one is refused before anything is made.`,...p.parameters?.docs?.description}}}})))()}h();export{p as Default,m as __namedExportsOrder,f as default};