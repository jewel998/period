import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./jsx-runtime-DclU3Yl9.js";import{n as i,t as a}from"./pick-option-M0hMAfjW.js";import{n as o,t as s}from"./appearance-section-Nf4Q1HpY.js";var c,l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),a(),o(),c=r(),t(),{expect:l,fireEvent:u,fn:d,userEvent:f,within:p}=__STORYBOOK_MODULE_TEST__,m={title:`Settings/AppearanceSection`,component:s,args:{mode:`system`,theme:null,palettes:[{id:`lavender`,name:`Lavender`,swatch:`#7f56d9`},{id:`rose`,name:`Rose`,swatch:`#d9577a`},{id:`sage`,name:`Sage`,swatch:`#4f8a6f`}],adaptive:`off`,discreet:!1,customSeed:null,view:{decision:{themeId:`lavender`,reason:`off`},loggedToday:null,evidenceCycles:null},onMode:d(),onTheme:d(),onAdaptive:d(),onDiscreet:d(),onCustomSeed:d()},decorators:[e=>(0,c.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,c.jsx)(e,{})})]},h={play:async({canvasElement:e,args:t})=>{let n=p(e);await l(n.getByRole(`radio`,{name:`Lavender`})).toBeChecked(),await f.click(n.getByRole(`radio`,{name:`Dark`})),await l(t.onMode).toHaveBeenCalledWith(`dark`),await f.click(n.getByRole(`radio`,{name:`Sage`})),await l(t.onTheme).toHaveBeenCalledWith(`sage`),u.input(n.getByLabelText(`Make a palette from my own colour`),{target:{value:`#2f7d57`}}),await l(t.onCustomSeed).toHaveBeenCalledWith(`#2f7d57`),await i(e,`Let colours follow how I feel`,`Logged, and my pattern`),await l(t.onAdaptive).toHaveBeenCalledWith(`logged+predicted`),await f.click(n.getByRole(`checkbox`,{name:/Discreet look/})),await l(t.onDiscreet).toHaveBeenCalledWith(!0),await f.click(n.getByText(`Why this colour?`)),await l(n.getByText(/Colours do not follow your mood/)).toBeVisible()}},g={args:{adaptive:`logged+predicted`,view:{decision:{themeId:`ocean`,reason:`predicted`,confidence:`high`},loggedToday:null,evidenceCycles:5}},play:async({canvasElement:e})=>{let t=p(e);await f.click(t.getByText(`Why this colour?`)),await l(t.getByText(/from 5 earlier cycles point to this colour/)).toBeVisible(),await l(t.queryByText(/Happy|Calm|Low|Irritable|Energetic/)).toBeNull()}},_=[`Default`,`Variants`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("radio", { name: "Lavender" })).toBeChecked();
    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));
    await expect(args.onMode).toHaveBeenCalledWith("dark");
    await userEvent.click(canvas.getByRole("radio", { name: "Sage" }));
    await expect(args.onTheme).toHaveBeenCalledWith("sage");

    // Her own colour: picking one hands it over, and then it is a palette of its own in the list.
    fireEvent.input(canvas.getByLabelText("Make a palette from my own colour"), {
      target: { value: "#2f7d57" },
    });
    await expect(args.onCustomSeed).toHaveBeenCalledWith("#2f7d57");

    await pickOption(canvasElement, "Let colours follow how I feel", "Logged, and my pattern");
    await expect(args.onAdaptive).toHaveBeenCalledWith("logged+predicted");
    await userEvent.click(canvas.getByRole("checkbox", { name: /Discreet look/ }));
    await expect(args.onDiscreet).toHaveBeenCalledWith(true);

    await userEvent.click(canvas.getByText("Why this colour?"));
    await expect(canvas.getByText(/Colours do not follow your mood/)).toBeVisible();
  },
}`,...h.parameters?.docs?.source},description:{story:`Pick light, dark or the device's setting, a palette, and whether colours follow how she feels. The default palette
is shown as chosen until she picks another, and "Why this colour?" explains today's palette in words that never
name a predicted mood.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    adaptive: "logged+predicted",
    view: {
      decision: { themeId: "ocean", reason: "predicted", confidence: "high" },
      loggedToday: null,
      evidenceCycles: 5,
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Why this colour?"));
    await expect(canvas.getByText(/from 5 earlier cycles point to this colour/)).toBeVisible();
    // A predicted colour never names a mood.
    await expect(canvas.queryByText(/Happy|Calm|Low|Irritable|Energetic/)).toBeNull();
  },
}`,...g.parameters?.docs?.source},description:{story:`The explanation for a colour that came from a logged mood, and for one that came from her own pattern.`,...g.parameters?.docs?.description}}}})))()}v();export{h as Default,g as Variants,_ as __namedExportsOrder,m as default};