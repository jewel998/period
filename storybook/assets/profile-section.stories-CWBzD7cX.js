import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{a as i,r as a}from"./human-traits-CwxU93kk.js";import{n as o,t as s}from"./profile-section-D5i3hm0B.js";var c,l,u,d,f,p,m,h,g;function _(){return(_=e((()=>{n(),i(),o(),c=r(),t(),{expect:l,fn:u,userEvent:d,waitFor:f,within:p}=__STORYBOOK_MODULE_TEST__,m={title:`Settings/ProfileSection`,component:s,args:{profile:{displayName:`Sam`,avatar:{class:`human`,traits:a(`female`)},birthday:`1999-04-02`,tracksCycle:!0},onChange:u()},decorators:[e=>(0,c.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,c.jsx)(e,{})})]},h={play:async({canvasElement:e,args:t})=>{let n=p(e);await l(n.getByRole(`button`,{name:`Save name`})).toBeDisabled();let r=n.getByRole(`textbox`,{name:`Name`});await d.clear(r),await d.click(n.getByRole(`button`,{name:`Save name`})),await l(await n.findByText(`Enter the name you want people to see`)).toBeVisible(),await l(t.onChange).not.toHaveBeenCalled(),await d.type(r,`  Sammy `),await d.click(n.getByRole(`button`,{name:`Save name`})),await l(t.onChange).toHaveBeenLastCalledWith(l.objectContaining({displayName:`Sammy`})),await d.click(n.getByRole(`checkbox`,{name:`I track a menstrual cycle`})),await l(t.onChange).toHaveBeenLastCalledWith(l.objectContaining({tracksCycle:!1})),await d.click(n.getByRole(`button`,{name:`Change avatar`}));let i=p(document.body);await f(()=>l(i.getByRole(`dialog`,{name:`Change avatar`})).toBeVisible()),await d.click(i.getByRole(`radio`,{name:`Pick an animal`})),await d.click(i.getByRole(`radio`,{name:`Owl`})),await d.click(i.getByRole(`button`,{name:`Done`})),await l(t.onChange).toHaveBeenLastCalledWith(l.objectContaining({avatar:{class:`animal`,character:`owl`}}))}},g=[`Default`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Save name" })).toBeDisabled();

    const name = canvas.getByRole("textbox", { name: "Name" });
    await userEvent.clear(name);
    await userEvent.click(canvas.getByRole("button", { name: "Save name" }));
    await expect(await canvas.findByText("Enter the name you want people to see")).toBeVisible();
    await expect(args.onChange).not.toHaveBeenCalled();

    await userEvent.type(name, "  Sammy ");
    await userEvent.click(canvas.getByRole("button", { name: "Save name" }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ displayName: "Sammy" }),
    );

    await userEvent.click(canvas.getByRole("checkbox", { name: "I track a menstrual cycle" }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ tracksCycle: false }),
    );

    await userEvent.click(canvas.getByRole("button", { name: "Change avatar" }));
    const sheet = within(document.body);
    await waitFor(() => expect(sheet.getByRole("dialog", { name: "Change avatar" })).toBeVisible());
    await userEvent.click(sheet.getByRole("radio", { name: "Pick an animal" }));
    await userEvent.click(sheet.getByRole("radio", { name: "Owl" }));
    await userEvent.click(sheet.getByRole("button", { name: "Done" }));
    await expect(args.onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ avatar: { class: "animal", character: "owl" } }),
    );
  },
}`,...h.parameters?.docs?.source},description:{story:`Rename (Save name is off until the name changes, and an empty name is refused), turn cycle tracking off, and
change the avatar in a sheet. Every change goes up through one callback with the whole profile.`,...h.parameters?.docs?.description}}}})))()}_();export{h as Default,g as __namedExportsOrder,m as default};