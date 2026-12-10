import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t,t as n}from"./runtime-BBPpYFU7.js";import{t as r}from"./react-Dl6wxFMh.js";import{t as i}from"./jsx-runtime-DclU3Yl9.js";import{n as a,t as o}from"./install-section-q0k7QZlG.js";var s,c,l,u,d,f,p,m,h,g,_;function v(){return(v=e((()=>{n(),s=r(),a(),c=i(),t(),{expect:l,fn:u,userEvent:d,within:f}=__STORYBOOK_MODULE_TEST__,p={title:`Settings/InstallSection`,component:o,args:{how:`prompt`,onInstall:u()},argTypes:{how:{control:`select`,options:[`prompt`,`ios-safari`,`ios-other`,`mac-safari`,`android`,`desktop-chromium`,`unsupported`,`none`]}},decorators:[e=>(0,c.jsx)(`main`,{className:`mx-auto max-w-md p-4`,children:(0,c.jsx)(e,{})})]},m={play:async({canvasElement:e,args:t})=>{await d.click(f(e).getByRole(`button`,{name:`Install`})),await l(t.onInstall).toHaveBeenCalledTimes(1)}},h=[[`ios-safari`,`iPhone Safari`],[`ios-other`,`iPhone Chrome`],[`mac-safari`,`Mac Safari`],[`android`,`Android`],[`desktop-chromium`,`Computer Chrome`],[`unsupported`,`Firefox`],[`none`,`Installed`]],g={render:function(e){let[t,n]=(0,s.useState)(`ios-safari`);return(0,c.jsxs)(`div`,{className:`flex flex-col gap-4`,children:[(0,c.jsx)(`div`,{className:`flex flex-wrap gap-2`,children:h.map(([e,t])=>(0,c.jsx)(`button`,{type:`button`,className:`rounded-lg border border-primary px-2 py-1 text-sm text-primary`,onClick:()=>n(e),children:t},e))}),(0,c.jsx)(o,{how:t,onInstall:e.onInstall})]})},play:async({canvasElement:e})=>{let t=f(e),n=e=>d.click(t.getByRole(`button`,{name:e}));await l(t.getByText(`Tap the Share button in Safari.`)).toBeVisible(),await n(`iPhone Chrome`),await l(t.getByText(`Tap the Share button in your browser.`)).toBeVisible(),await n(`Mac Safari`),await l(t.getByText(/Choose Add to Dock/)).toBeVisible(),await n(`Android`),await l(t.getByText(/Choose Install app, or Add to Home screen/)).toBeVisible(),await n(`Computer Chrome`),await l(t.getByText(/Click the install icon/)).toBeVisible(),await n(`Firefox`),await l(t.getByText(/This browser cannot install the app/)).toBeVisible(),await n(`Installed`),await l(t.queryByRole(`heading`,{name:`Install the app`})).toBeNull(),await l(t.queryByRole(`button`,{name:`Install`})).toBeNull()}},_=[`Default`,`Variants`],m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  play: async ({ canvasElement, args }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Install" }));
    await expect(args.onInstall).toHaveBeenCalledTimes(1);
  },
}`,...m.parameters?.docs?.source},description:{story:`Where the browser offers an install, there is one button.`,...m.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  render: function Render(args) {
    const [how, setHow] = useState<(typeof CHOICES)[number][0]>("ios-safari");
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          {CHOICES.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="rounded-lg border border-primary px-2 py-1 text-sm text-primary"
              onClick={() => setHow(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <InstallSection how={how} onInstall={args.onInstall} />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const show = (label: string) => userEvent.click(canvas.getByRole("button", { name: label }));
    await expect(canvas.getByText("Tap the Share button in Safari.")).toBeVisible();
    await show("iPhone Chrome");
    await expect(canvas.getByText("Tap the Share button in your browser.")).toBeVisible();
    await show("Mac Safari");
    await expect(canvas.getByText(/Choose Add to Dock/)).toBeVisible();
    await show("Android");
    await expect(canvas.getByText(/Choose Install app, or Add to Home screen/)).toBeVisible();
    await show("Computer Chrome");
    await expect(canvas.getByText(/Click the install icon/)).toBeVisible();
    await show("Firefox");
    await expect(canvas.getByText(/This browser cannot install the app/)).toBeVisible();
    await show("Installed");
    await expect(canvas.queryByRole("heading", { name: "Install the app" })).toBeNull();
    // Steps, never a button: only a browser that offers an install gets one.
    await expect(canvas.queryByRole("button", { name: "Install" })).toBeNull();
  },
}`,...g.parameters?.docs?.source},description:{story:`Where there is no install button the steps are written for that browser and device: Safari on an iPhone, another
browser on an iPhone, Safari on a Mac, an Android browser, and Chrome or Edge on a computer. A browser that cannot
install says so, and nothing shows once the app is installed. The buttons above the card only switch what is shown.`,...g.parameters?.docs?.description}}}})))()}v();export{m as Default,g as Variants,_ as __namedExportsOrder,p as default};