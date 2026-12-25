const story = [
["The engine","Who runs your code?","docs",[
["Turn light into dark.","Drag across the landscape to reveal the negative. Tap the picture to flip the whole image. Each point in the picture has red, green and blue channels. In this image each channel fits in one byte, so its value is between 0 and 255. A negative swaps the ends of that scale. A low red value of 24 becomes 231. A high red value of 240 becomes 15.","The fourth channel, alpha, describes opacity. Inverting it would make solid areas transparent. Our filter leaves every fourth byte alone."],
["Who handles the click?","Chrome figures out which element you clicked and dispatches an event. The browser calls the JavaScript function registered for that event. V8 is the part of Chrome that understands and runs that function. It has no built-in idea of a photograph, a button or a screen.","The canvas API supplies an ImageData object. Its data property gives our function a flat sequence of channel values. After the function returns, the browser can draw those bytes back onto the canvas. That boundary explains why the same filter math can also run in Node.js with a different source of pixels."],
["Why skip every fourth byte?","We’ll follow these two functions through the engine. The outer one walks across the image. The inner one takes a single channel and returns the distance from white. The loop advances four positions at a time because each pixel occupies four consecutive slots.","The function changes its input in place. Calling it twice on these eight-bit values restores the original image. Try pressing Invert RGB twice in the color mixer."],
["The cost of a single frame.","A 1,920 × 1,080 image has 2,073,600 pixels. Our loop calls invert once per color channel. That’s 6,220,800 calls for one click. Can V8 skip the overhead of a separate call each time?","It can sometimes fold the body of a small function into its caller. But compiling a faster version takes time too. The tension between starting quickly and running quickly has shaped V8 since the beginning."]]],
["The beginning","Why speed mattered.","blog/10-years",[
["A farm in Denmark.","In 2006, Google hired Lars Bak to build the JavaScript engine for a browser still under wraps. Some of the first engineers worked in an outbuilding on his farm near Aarhus. They named the project after the eight-cylinder engine in a muscle car.","Websites were turning into applications. Editing a document or dragging a map meant running JavaScript again and again while the user waited for the screen to respond."],
["The first Chrome release.","In September 2008, Chrome arrived with V8. The first V8 compiled JavaScript directly into machine code. A hidden class is an internal description of the layout of an object, a group of named values. An inline cache is a record kept at one operation, such as reading a property. V8 used both to speed up repeated lookups.","Consider image.data. If many images have the same internal layout, the engine can check that layout and reuse a known way to find data. When the layout changes, it needs a more general lookup."],
["The startup problem.","Our editor has a dozen filters, a print dialog and an export wizard. If you only click Negative, why wait for every other feature to be ready?","In 2017, Ignition and TurboFan became V8’s default pipeline. Ignition could start running compact bytecode quickly. TurboFan could then spend more time optimizing frequently used code."],
["Different ways to compile.","Sparkplug arrived in 2021 to produce machine code quickly from bytecode. Maglev followed as a mid-tier optimizing compiler in 2023. These give V8 more choices about how much compilation work to invest.","A particular function can skip tiers or stay in one tier. Device, engine build and runtime behavior all matter. Before any of those decisions, the engine has a more basic problem. What do the characters in our file mean?"]]],
["The parser","How code gets its meaning.","blog/preparser",[
["Split a line into tokens.","Parsing means finding the structure of a program. First the scanner groups characters into tokens, the meaningful pieces of the language. In return 255 - value, the word return is a keyword, 255 is one numeric literal, the dash is an operator and value is an identifier. Spaces help separate words but don’t become operands.","A minus sign alone doesn’t tell us whether it negates a number or subtracts one expression from another. The parser uses the surrounding tokens and the grammar of JavaScript to settle that question."],
["Which operation comes first?","An abstract syntax tree records the relationships in the program. The return statement has a child expression. That subtraction has two children, the number 255 on the left and a reference to value on the right.","Follow the branches. Swapping the leaves would calculate value minus 255. The same collection of tokens could now give a different answer. Order survives even after whitespace and punctuation disappear from the drawing."],
["Where does value live?","In invert(value), the name inside the parentheses is a parameter. It creates a binding, a link between the name value and the input for this call. The identifier inside the subtraction refers to that binding. When the function is called for the next channel, the same source expression reads a different argument.","This is lexical scope. A name is resolved according to where the function was written. A variable named value in the caller does not replace the parameter simply because the two share a spelling."],
["A line break can change a photo.","Press Insert line break. The raised tile shows the red channel of one pixel. JavaScript disallows a line terminator between return and its expression. With the break, automatic semicolon insertion ends the return early. The function returns undefined, even though the subtraction still looks close by.","Writing undefined into this clamped byte array produces zero. This diagram shows red alone. If the filter runs on all three channels, the pixel turns black. A visual bug can begin in the grammar, long before the engine has touched a pixel."]]],
["Ignition","How Ignition runs code.","blog/ignition-interpreter",[
["What does Ignition read?","A bytecode generator walks the parsed representation and emits instructions for Ignition, V8’s interpreter. Bytecode is a compact format designed for V8. It can describe operations like loading a constant, reading an argument and returning a result.","The illustration uses readable instruction names to show the effect of one possible sequence. Real bytecode varies by version and may include additional operands for collecting feedback."],
["Where does 255 wait?","Each call has a frame, its own workspace. Ignition’s registers are numbered slots in that workspace. They are distinct from physical registers built into a CPU. One special register, the accumulator, is an implicit input or output of many instructions. An instruction can use it without spending another byte naming it.","Our sample input is 24. First keep 255 in a temporary register. Then load the argument into the accumulator. Both operands are ready, and their order matters."],
["Subtract, then return.","The subtraction uses the saved 255 as its left operand and the accumulator’s 24 as its right operand. Its result, 231, replaces the old accumulator value. Return hands that result to the calling function.","Notice that the original image has not changed yet. The caller still has to store 231 into the correct array slot. Returning a value and writing memory are separate actions."],
["Back around the loop.","The caller stores red, repeats the work for green and blue, then advances its index by four. A comparison checks whether there is another pixel. A backward jump brings execution back to the loop body when there is more work.","Repeated visits to this same code give the engine evidence about the values it sees. Before we follow that evidence, let’s locate the data that survives each return."]]],
["Memory","What stays after a call?","blog/fast-properties",[
["A call inside a call.","While applyNegative is running, it calls invert. In a simplified interpreter view, a new frame appears on the call stack. It keeps the information needed for this invocation, including the argument and where execution should resume.","The caller waits underneath. Its index still points at the current pixel. On return, the upper frame goes away and the caller continues with the result. Optimized code can eliminate a separate frame by inlining the call."],
["Pass a view of the picture.","The data parameter refers to a typed array. Passing that reference into a function does not copy the whole photograph. The typed array describes a view over an ArrayBuffer, including a length and an offset.","V8 manages the JavaScript objects on its heap. The backing bytes can live outside that heap. The drawing separates the wrapper from the storage so you can see why a small object can keep a large allocation alive."],
["Two names, one buffer.","Suppose the editor saves a preview with data.subarray(0, 4). This creates a second view showing just one pixel. Both views refer to the same underlying buffer. A change through either view is visible to the other.","For a real undo snapshot we need independent bytes. Calling data.slice() copies them. This costs memory immediately, but editing the current image will no longer overwrite the saved version."],
["Returning is only half the story.","The last call finishes. Its working frame can disappear, yet the editor still holds the image so it can draw it again. A preview can also keep the buffer alive long after the original variable has gone out of scope.","A call ends at a particular point. An object lives as long as the running program can still reach it. Keep that distinction in mind when we close the editor in chapter seven."]]],
["Optimization","What repetition teaches V8.","blog/maglev",[
["Watch the same operation.","The subtraction in invert sees numbers over and over. V8 can collect feedback about the kinds of operands encountered at that operation. Elsewhere, a property read can collect evidence about object shapes.","Feedback belongs to particular sites in the code. Two additions inside the same function can have quite different histories. Our strip shows sample observations, not a timer or a real compilation threshold."],
["When does compiling pay off?","Sparkplug can translate bytecode into baseline machine code with little analysis. An optimizing compiler such as Maglev or TurboFan can invest more time in a representation that exposes relationships between operations.","In a hot loop, one that runs repeatedly, the compiler might replace a call to invert with its body. This is called inlining. Now the calculation is visible next to the typed array read. That context may let the compiler prove facts about the range of values and remove redundant work."],
["A shortcut needs a guard.","Imagine a specialized version that expects a number. It can use a fast numeric subtraction after checking that expectation. A guard is the check that keeps the shortcut correct. Sometimes the compiler can prove the input’s type and omit the check.","The actual pixel loop reads numbers from a typed array. To challenge our hypothetical guard, we’ll call invert directly from another place and pass a string instead."],
["What if 24 arrives as text?","Try the string input. JavaScript still has to evaluate 255 minus the string “24”. Subtraction converts the string to a number, so the answer is still 231. A number-only shortcut would need another path.","If an optimized assumption fails, V8 can reconstruct a less specialized execution state and continue. This is deoptimization. The program keeps its meaning. The diagram models one possible response, since a real compiler may already handle both cases."]]],
["Garbage collection","What keeps data alive?","blog/trash-talk",[
["Close the editor.","The editor releases its reference to the image. A tiny preview still sits in a history list. Follow its line to the buffer. As long as the preview can be used, the engine has to preserve the bytes behind it.","This is a common source of surprise. A four-byte view can retain a multi-megabyte buffer. Keeping a copy of just those four bytes instead can let the large original become collectible."],
["Trace what is reachable.","The collector starts from roots, including live references from execution and globals. It follows references to other objects, marking those it can reach. The history list leads to the preview and then to the buffer.","An isolated cycle is different. Two objects might refer to each other forever. If no path from a root reaches either object, the cycle alone does not keep them alive."],
["Release the preview.","Remove the history entry. In our model that cuts the final path to the old buffer. The faded objects are now eligible for collection. Losing the last reference does not schedule an immediate cleanup at that line of JavaScript.","The collector chooses when to work. Memory may be reused within the process, so even a successful collection need not produce an immediate drop in a system memory graph."],
["Make room for the next image.","V8 uses generations because many objects die young. Young collections focus on recent allocations. Survivors may move to older space. A major collection can trace a much larger set of objects and compact selected regions.","Parallel work splits a job among several workers. Concurrent work overlaps with JavaScript. Incremental work divides a large job into shorter slices. Some phases still pause the program. A useful way to investigate a leak is to ask which path from a live root is keeping an unwanted object around."]]]
];

const captions=[
['Drag across the landscape to compare its colors.','Chrome receives your click. V8 runs the code that changes the pixels.','The loop changes red, green and blue, then skips the opacity byte.','Each of the 2,073,600 pixels needs three color changes.'],
['The first team starts building a faster engine in Denmark.','Chrome launches with V8. JavaScript can run as machine code.','Ignition starts running code while TurboFan can speed up busy functions.','Maglev gives V8 a middle option between quick startup and deeper optimization.'],
['Each piece of the line has a job. Read them from left to right.','Read from the bottom up. Subtract the right value from 255, then return the answer.','Drag the input to see how the argument changes the result.','The raised tile is one pixel. Watch its red channel as the code changes.'],
['Load the largest possible color value, 255, into the working space.','Save 255 first. Now the working space can hold the input, 24.','Subtract the input from the saved number. The result replaces 24.','The caller receives 231 and writes it into the red channel.'],
['Only the top call is running. The two below are waiting.','The view tells JavaScript where to find the image bytes.','Two views point to the same bytes. Editing one changes what the other sees.','The calls have finished. The editor still needs the image.'],
['Each mark represents one call. So far every input has been a number.','The compiler can place the calculation directly inside the loop.','A type check protects the shortcut. This input is a number.','Try passing text instead. Watch the route change while the result stays 231.'],
['Follow the arrows. The preview keeps the original image bytes alive.','A and B point to each other, but the program cannot reach either one.','Remove the preview to break the last path to the image.','The pale blocks clear as the collector makes space for new data.']];
const alternate={
 '2-3':'The line break ends the return early. The missing value becomes a black channel.',
 '5-3':'The text “24” becomes the number 24 before subtraction.',
 '6-2':'The old buffer is now eligible for cleanup. Collection can happen later.'
};
const switches={
 '0-0':['Show negative','Show original'],
 '2-3':['Insert line break','Restore expression'],
 '5-3':['Pass a string','Pass a number'],
 '6-2':['Remove preview','Restore preview']
};

const definitions={

  "Abstract syntax tree": "A tree that shows which parts of a program belong together. In return 255 − value, the subtraction is a branch under return. The usual abbreviation is AST.",
  "Array": "An ordered collection of values. The array [24, 80, 160] can describe the red, green and blue components of one pixel.",
  "Binary": "A way of writing numbers with just 0 and 1. The eight digits 00011000 represent the number 24.",
  "Bit": "One binary digit, either 0 or 1. Eight bits make a byte, which has 256 possible values.",
  "Buffer": "A block of memory that holds data. A photo filter can read many pixels from a single buffer.",
  "Call stack": "The active function calls, arranged in the order they began. When applyNegative calls invert, invert sits on top until it returns.",
  "Callback": "A function you pass to other code so it can call the function when needed. A click handler is one example.",
  "Clamping": "Keeping a value within a range. In an eight-bit image channel, clamping changes −5 to 0 and 300 to 255.",
  "Color channel": "One component of a color. To invert just the red channel, replace red with 255 minus red and leave green and blue alone.",
  "Control flow": "The order in which instructions run. A loop sends execution back to an earlier instruction so the next pixel can be processed.",
  "Event listener": "A function registered to respond to an event. The editor can use a click listener to run the Negative filter.",
  "Expression": "Code that produces a value. If value is 24, the expression 255 − value produces 231.",
  "Function call": "An instruction to run a function with specific inputs. In invert(24), the number 24 is the argument.",
  "Hot code": "Code that runs often enough to be worth optimizing. A loop that processes millions of pixels is a good candidate.",
  "ImageData": "A browser object that holds a rectangle of pixels, its width and its height. In this example, its data array has four bytes for each pixel.",
  "Index": "An item’s position in a sequence. JavaScript array indexes start at 0, so the first pixel’s blue channel is at index 2 in RGBA data.",
  "Instruction": "One operation for an interpreter or processor to carry out, such as loading a number or subtracting two values.",
  "Literal": "A value written directly in code. In 255 − value, 255 is a number literal and value is a name.",
  "Memory allocation": "Setting aside space for data. Copying a picture into a new buffer requires another allocation.",
  "Opacity": "How much a pixel hides the background. In this example, an alpha byte of 0 is transparent and 255 is opaque.",
  "Reachability": "Whether a chain of references still connects an object to a live starting point. A saved preview can keep the entire photo buffer reachable.",
  "Return statement": "The part of a function that ends the call and sends a result to the caller. A bare return in an ordinary JavaScript function sends back undefined.",
  "RGB": "Red, green and blue. Equal amounts make a shade of gray, ranging from black at [0, 0, 0] to white at [255, 255, 255].",
  "Scope": "The region of a program where a particular name is available. Two functions can each have a parameter called value without sharing it.",
  "String": "A sequence of characters. The text “24” looks like the number 24, but JavaScript treats the two as different types.",
  "Type conversion": "Changing the type of a value. Subtraction converts the string “24” to a number, so 255 minus “24” evaluates to 231.",
  "Uint8ClampedArray": "A typed array that stores whole numbers from 0 to 255. Writing a number outside this range stores the nearest endpoint.",
  "Undefined": "The JavaScript value you get when an ordinary function returns without a result. Writing it into a Uint8ClampedArray stores zero."
,

'Source code':'The human-readable instructions that a programmer writes in a language such as JavaScript.',
'Host':'The program that provides the engine with work and services. Chrome provides a screen and input events. Node.js provides access to files and other system services.',
'Parameter':'A name in a function declaration. In double(n), n is the parameter. When you call double(6), the supplied 6 is the argument.',
'Argument':'A value supplied when calling a function. The argument in invert(24) is the number 24.',
'Operator':'A symbol or word that performs an action on values. A minus sign between two numbers asks for subtraction.',
'Identifier':'A name that refers to something in the program, such as a function or a parameter.',
'Keyword':'A word with a special job in the language. For example, return sends a result to the caller.',
'Grammar':'The rules for arranging words and symbols into a valid program.',
'Syntax':'The written structure of a program, including its words, punctuation and order.',
'Opcode':'The part of an instruction that specifies the operation to perform.',
'Operand':'A piece of data used by an operation. In 255 minus 24, both numbers are operands.',
'RGBA':'Red, green, blue and alpha. The first three describe color. Alpha describes how opaque the pixel is.',
'Alpha':'The opacity of a pixel. In this example 0 is fully transparent and 255 is fully opaque.',
'Canvas':'A drawing surface that a browser gives JavaScript. Its pixel data can be read, edited and put back.',
'Event':'A notification that something happened, such as a mouse click. A program can register a function to handle it.',
'API':'An application programming interface is a set of operations one program exposes to another. The Canvas API lets a script draw on a web page.',
'Loop':'A part of a program that repeats. The filter loop moves four bytes at a time to reach the next pixel.',
'Property':'A named value on an object, such as the width of an image.',
'Closure':'A function together with access to bindings in the surrounding code where it was created.',
'Memory leak':'Memory stays occupied because the program accidentally keeps a path to something it no longer needs.',
'Generation':'A group of heap objects organized by age. Separating younger objects lets V8 focus frequent collections on recent allocations.',
'JavaScript':'A programming language used to describe actions, decisions and calculations. Browsers and other programs can run it.',
'V8':'Google’s open-source engine for JavaScript and WebAssembly. Chrome and Node.js embed it.',
'CPU':'Central processing unit. The hardware that executes instructions for a particular processor architecture.',
'Runtime':'The environment in which code runs, or the time when it runs. Node.js is a runtime that includes V8 and services such as file access.',
'Function':'A reusable block of code. Calling it supplies inputs and starts its work.',
'Compiler':'Software that translates a program from one representation into another, for example from bytecode to machine code.',
'Machine code':'Instructions encoded for a physical processor, such as x64 or ARM64.',
'Bytecode':'Compact instructions for a software engine. V8’s Ignition understands its own bytecode format.',
'Interpreter':'A program that reads instructions and performs the operation each one describes.',
'JIT':'Just-in-time compilation produces machine code while the program runs, sometimes using information from earlier calls.',
'AST':'Abstract syntax tree. A branching representation of how pieces of a program fit together.',
'Token':'One meaningful unit of source text, such as a number, a name or a minus sign.',
'Lexical scope':'The part of the written program where a particular name can be used. Nested code looks outward for names it does not define.',
'Binding':'An association between a name and its value or storage location within a scope.',
'Register':'A small place to hold a value. Ignition’s virtual registers are logical slots. A CPU has separate hardware registers.',
'Accumulator':'The implicit working register used by many Ignition instructions. Subtraction reads it and puts the answer back there.',
'Frame':'The workspace for one active function call, with the information needed to continue execution.',
'Stack':'The ordered set of active calls. Usually the most recent call returns first.',
'Heap':'The region of memory managed for objects whose lifetimes need not match the call that created them.',
'Reference':'A way to reach an object. Two references can point to the same object, so one edit is visible through both.',
'Pointer':'A low-level value representing a memory address. JavaScript does not expose raw addresses of ordinary objects.',
'Object':'A value that can hold named properties. For example, image.width reads the width property of image.',
'Hidden class':'An internal V8 description of an object’s shape, also called a Map. Similar objects can share one.',
'Inline cache':'Feedback kept at a particular operation, such as a property read, that can help a later access reuse a known lookup.',
'Inlining':'A compiler transformation that incorporates a called function’s work directly into the caller.',
'Optimization':'Changing the way a program executes to reduce work while preserving its observable behavior.',
'Deoptimization':'Leaving specialized code and reconstructing a more general execution state, for instance after a failed assumption.',
'Garbage collection':'Automatic recovery of memory occupied by unreachable objects. The timing is controlled by the runtime.',
'ArrayBuffer':'An object representing a block of bytes. A view gives you a way to read and write them.',
'Typed array':'A sequence of values backed by bytes, with a fixed element type such as Uint8ClampedArray.',
'Byte':'Eight bits. As an unsigned integer a byte holds a number from 0 to 255.',
'Pixel':'One sample in an image. This course uses four bytes per pixel for red, green, blue and opacity.',
'Guard':'A check before specialized work. For example, does this argument have the expected type?',
'Root':'A starting point for finding live objects, such as a reference in an active frame.',
'Feedback':'Observations made as code runs, such as which types of values have reached one subtraction.',
'Scanner':'The part of V8 that recognizes tokens in source text.',
'Parser':'The part of V8 that checks grammatical structure and builds a representation of the program.',
'Ignition':'V8’s interpreter. It executes bytecode and can record feedback.',
'Sparkplug':'A baseline compiler that translates bytecode to machine code quickly.',
'Maglev':'A mid-tier optimizing compiler that uses feedback to specialize code.',
'TurboFan':'V8’s top optimizing compiler tier. It can spend more time analyzing code that runs often.'
};
const notes=[
['For the 640 × 400 canvas, 640 × 400 × 4 = 1,024,000 bytes of RGBA data before any object overhead.','The browser’s native bindings connect the JavaScript call to the Canvas API. V8 alone provides no document or canvas.','Uint8ClampedArray converts writes into the range 0–255. A half-integer tie goes to the even integer, so 127.5 becomes 128.','The 1080p count describes 6,220,800 source-level calls. An optimized loop can execute fewer actual call instructions.'],
['The engineering goal was low latency for interactive applications. Large programs also make parsing and code storage significant costs.','V8 calls the hidden class a Map. Adding the same named properties in different orders can lead to different Maps. Indexed elements are managed separately.','The original direct compiler and later Crankshaft pipeline predate today’s design. The 2017 transition replaced Full-codegen and Crankshaft.','Sparkplug compiles from bytecode. Maglev builds an intermediate graph using feedback. TurboFan can invest in more expensive transformations.'],
['Scanning is context sensitive. For example, a slash can start a regular expression or mean division depending on the grammar position.','V8 may preparse a nested function to validate syntax and collect scope information, building its full tree later.','A nested function can retain an outer binding in a context after the outer call returns. This is one way a closure preserves state.','The grammar restricts a line terminator after return. The expression that follows becomes a separate statement, unreachable in this example.'],
['The recorded function uses 11 bytecode bytes. Wide extends operand width so the literal 255 fits a signed immediate.','Star0 encodes the destination in the opcode. Ldar a0 reads the first explicit argument, distinct from the receiver.','Sub r0, [0] subtracts the accumulator from r0. The bracketed operand identifies a feedback slot, not a third number to subtract.','A back edge is a jump to an earlier point in the loop. On-stack replacement can transfer a running loop into compiled code without waiting for the next call.'],
['A physical optimized frame may correspond to several inlined JavaScript calls. Deoptimization metadata lets V8 recover their logical state.','Values may be tagged to distinguish small integers from heap references. The exact representation depends on build settings and architecture.','A typed array records its byte offset and length. Even a view with byteLength 4 can have a buffer with byteLength 1024000.','Returning removes a call’s active state. An escaped object or a captured binding may remain live through a completely different path.'],
['A feedback vector can record distinct observations for different operations within one function. The strip is an illustration of inputs.','Inlining exposes more operations to analysis but increases generated code size. Heuristics balance those costs against expected reuse.','A guard may check a tag or object Map. A compiler can eliminate a check when earlier operations already establish the required fact.','An eager deoptimization can transfer execution at a failed check. V8 uses recorded metadata to materialize values for the continuation.'],
['A retaining path can run from a global through an undo list to a typed array and its backing store. A heap snapshot can reveal that path.','Marking must account for changes while JavaScript runs. Write barriers record relevant pointer updates so the collector can preserve live objects.','Unreachable does not mean immediately reclaimed. Weak references and finalizers cannot provide a reliable cleanup deadline.','An old object can point to a young one. Remembered sets track such edges so a young collection need not rescan every old object.']
];
const sources=['api/api.cc','objects/map.h','parsing/parser.cc','interpreter/bytecode-generator.cc','objects/js-array-buffer.h','maglev/maglev-graph-builder.cc','heap/mark-compact.cc'];
const posts=['https://v8.dev/','https://v8.dev/blog/fast-properties','https://v8.dev/blog/preparser','https://v8.dev/blog/ignition-interpreter','https://v8.dev/blog/pointer-compression','https://v8.dev/blog/maglev','https://v8.dev/blog/trash-talk'];

const goals=[
   'One tap changes millions of pixels. Follow the click through Chrome and see where V8 takes over.',
   'A page can load a dozen filters before you choose one. See how V8 decides which code to prepare first.',
   'Move a single line of code and the entire photo turns black. Read the syntax tree to find out why.',
   'Follow the red channel through five instructions. Where does Ignition keep 255 while it loads the value 24?',
   'Change one pixel in a thumbnail. If the original changes too, where are the two images stored?',
   'After thousands of numbers, your filter receives the text “24”. Find out what happens to the shortcut V8 learned.',
   'You deleted a photo. Why is it still in memory? Follow the last reference back to your editing history.'
 ];
