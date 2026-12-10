import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./default-profile-XPGroHIh.js";import{n as o,t as s}from"./pick-option-M0hMAfjW.js";import{n as c,t as l}from"./cycle-section-NxNB-12-.js";var u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),i(),s(),c(),u=r(),t(),{expect:d,fn:f,userEvent:p,within:m}=__STORYBOOK_MODULE_TEST__,h={title:`Settings/CycleSection`,component:l,args:{profile:{...a(),regularity:`regular`},onSave:f()},decorators:[e=>(0,u.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,u.jsx)(e,{})})]},g={play:async({canvasElement:e,args:t})=>{let n=m(e),r=()=>p.click(n.getByRole(`button`,{name:`Next`}));await d(n.getByText(`Step 1 of 4`)).toBeVisible(),await o(e,`How regular is your cycle?`,`I don't know`),await r(),await d(n.queryByRole(`textbox`,{name:`Usual`})).toBeNull(),await d(n.getByText(/You said you do not know/)).toBeVisible(),await p.click(n.getByRole(`button`,{name:`Back`})),await o(e,`How regular is your cycle?`,`Fairly regular`),await r(),await d(n.getAllByRole(`textbox`,{name:`Usual`})).toHaveLength(2),await r(),await o(e,`Which of these fits you now?`,`Hormonal contraception`),await o(e,`How should the app learn?`,`Use only my numbers`),await r(),await d(n.queryByRole(`button`,{name:`Next`})).toBeNull(),await d(n.getAllByRole(`textbox`,{name:`Days`})).toHaveLength(1),await p.click(n.getByRole(`checkbox`,{name:`Use the typical number`})),await d(n.getAllByRole(`textbox`,{name:`Days`})).toHaveLength(2),await p.click(n.getAllByRole(`button`,{name:`Increase Days`})[0]),await d(n.getAllByRole(`textbox`,{name:`Days`})[0]).toHaveValue(`13 days`),await d(t.onSave).not.toHaveBeenCalled(),await p.click(n.getByRole(`button`,{name:`Save`})),await d(t.onSave).toHaveBeenCalledTimes(1),await d(t.onSave).toHaveBeenCalledWith(d.objectContaining({regularity:`regular`,mode:`hormonal-contraception`,learning:`profile-only`,lutealDays:13})),await d(n.getByRole(`status`)).toHaveTextContent(`Saved`)}},_=[`Default`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const next = () => userEvent.click(canvas.getByRole("button", { name: "Next" }));
    await expect(canvas.getByText("Step 1 of 4")).toBeVisible();

    await pickOption(canvasElement, "How regular is your cycle?", "I don't know");
    await next();
    await expect(canvas.queryByRole("textbox", { name: "Usual" })).toBeNull();
    await expect(canvas.getByText(/You said you do not know/)).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Back" }));
    await pickOption(canvasElement, "How regular is your cycle?", "Fairly regular");
    await next();
    await expect(canvas.getAllByRole("textbox", { name: "Usual" })).toHaveLength(2);

    await next();
    await pickOption(canvasElement, "Which of these fits you now?", "Hormonal contraception");
    await pickOption(canvasElement, "How should the app learn?", "Use only my numbers");

    await next();
    await expect(canvas.queryByRole("button", { name: "Next" })).toBeNull();
    // Only the gap stepper shows until the typical number is turned off.
    await expect(canvas.getAllByRole("textbox", { name: "Days" })).toHaveLength(1);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Use the typical number" }));
    await expect(canvas.getAllByRole("textbox", { name: "Days" })).toHaveLength(2);
    await userEvent.click(canvas.getAllByRole("button", { name: "Increase Days" })[0]!);
    await expect(canvas.getAllByRole("textbox", { name: "Days" })[0]!).toHaveValue("13 days");
    await expect(args.onSave).not.toHaveBeenCalled();

    await userEvent.click(canvas.getByRole("button", { name: "Save" }));
    await expect(args.onSave).toHaveBeenCalledTimes(1);
    await expect(args.onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        regularity: "regular",
        mode: "hormonal-contraception",
        learning: "profile-only",
        lutealDays: 13,
      }),
    );
    await expect(canvas.getByRole("status")).toHaveTextContent("Saved");
  },
}`,...g.parameters?.docs?.source},description:{story:`Four short steps: how regular, your numbers, right now, fine tuning. "I don't know" replaces the two ranges
with a note, Back keeps every answer, and a custom number of days from ovulation appears only when the typical
value is turned off. Save is on the last step and hands back the whole profile.`,...g.parameters?.docs?.description}}}})))()}v();export{g as Default,_ as __namedExportsOrder,h as default};