import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./stepper-BuPk79UX.js";var o,s,c,l,u,d,f,p,m;function h(){return(h=e((()=>{n(),i(),o=r(),t(),{expect:s,fn:c,userEvent:l,waitFor:u,within:d}=__STORYBOOK_MODULE_TEST__,f={title:`UI/Stepper`,component:a,args:{label:`Example`,finishLabel:`Save`,onFinish:c(),steps:[{id:`one`,title:`First`,content:(0,o.jsx)(`p`,{children:`The first idea.`})},{id:`two`,title:`Second`,content:(0,o.jsx)(`input`,{"aria-label":`A note`,defaultValue:``})},{id:`three`,title:`Third`,content:(0,o.jsx)(`p`,{children:`The last idea.`})}]},decorators:[e=>(0,o.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,o.jsx)(e,{})})]},p={play:async({canvasElement:e,args:t})=>{let n=d(e);await s(n.getByText(`Step 1 of 3`)).toBeVisible(),await s(n.queryByRole(`button`,{name:`Back`})).toBeNull(),await l.click(n.getByRole(`button`,{name:`Next`})),await u(()=>s(n.getByRole(`heading`,{name:`Second`})).toHaveFocus()),await l.type(n.getByRole(`textbox`,{name:`A note`}),`kept`),await l.click(n.getByRole(`button`,{name:`Next`})),await s(n.getByText(`Step 3 of 3`)).toBeVisible(),await s(n.queryByRole(`button`,{name:`Next`})).toBeNull(),await s(t.onFinish).not.toHaveBeenCalled(),await l.click(n.getByRole(`button`,{name:`Back`})),await s(n.getByRole(`textbox`,{name:`A note`})).toHaveValue(``),await l.click(n.getByRole(`button`,{name:`Next`})),await l.click(n.getByRole(`button`,{name:`Save`})),await s(t.onFinish).toHaveBeenCalledTimes(1)}},m=[`Default`],p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Step 1 of 3")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Back" })).toBeNull();

    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await waitFor(() => expect(canvas.getByRole("heading", { name: "Second" })).toHaveFocus());
    await userEvent.type(canvas.getByRole("textbox", { name: "A note" }), "kept");

    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Step 3 of 3")).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Next" })).toBeNull();
    await expect(args.onFinish).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Back" }));
    await expect(canvas.getByRole("textbox", { name: "A note" })).toHaveValue("");
    await userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onFinish).toHaveBeenCalledTimes(1);
  },
}`,...p.parameters?.docs?.source},description:{story:`One idea at a time. The bar and "Step 2 of 3" show where you are, Back keeps what you entered, the new step's
title takes focus, and the last step offers the finishing button instead of Next. Turn on isFinishDisabled to
see it blocked.`,...p.parameters?.docs?.description}}}})))()}h();export{p as Default,m as __namedExportsOrder,f as default};