export type ObjectState = { id: string; type: string; fields: Record<string, string | number> }
export type Frame = { line: number; title: string; note: string; objects: ObjectState[]; refs: Record<string,string>; stack: string[]; output: string[]; focus?: string; phase?: 'Compile time' | 'Runtime' }
export type Connection = { from: string; to: string; label: string }
export type Lesson = { language?: 'Java' | 'C++'; group?: string; links?: Connection[]; takeaway?: string; question?: { prompt: string; choices: string[]; answer: number; explanation: string }; id: string; title: string; summary: string; classes: string[]; relation: string; code: string; frames: Frame[] }
export const frame = (line: number, title: string, note: string, objects: ObjectState[], refs: Record<string,string>, stack = ['main()'], output: string[] = []): Frame =>
  ({line,title,note,objects,refs,stack,output})
export const obj = (id: string, type: string, fields: ObjectState['fields']): ObjectState => ({id,type,fields})
export const basics: Lesson[] = [
{
 id:'objects',title:'Classes & objects',summary:'One class. Two independent objects.',classes:['Counter'],relation:'A class describes the fields and methods of its instances.',
 code:`class Counter {
  int value = 0;
  void increment() { value++; }
}
class Main {
  public static void main(String[] args) {
    Counter first = new Counter();
    Counter second = new Counter();
    first.increment();
    System.out.println(second.value);
  }
}`,
 frames:[
 frame(1,'Meet the class','Counter describes an instance field and a method. No Counter objects exist yet.',[],{}),
 frame(7,'Create the first instance','The new expression initializes a Counter. The variable first stores a reference to it.',[obj('c1','Counter',{value:0})],{first:'c1'}),
 frame(8,'Create another instance','second points to a different object. Its value field starts independently at zero.',[obj('c1','Counter',{value:0}),obj('c2','Counter',{value:0})],{first:'c1',second:'c2'}),
 frame(3,'Change one object','The call on first makes this refer to c1. Only c1.value increases.',[obj('c1','Counter',{value:1}),obj('c2','Counter',{value:0})],{first:'c1',second:'c2'},['main()','c1.increment()']),
 frame(10,'Observe independent state','second.value is still zero. Instance fields belong to individual objects.',[obj('c1','Counter',{value:1}),obj('c2','Counter',{value:0})],{first:'c1',second:'c2'},['main()'],['0']),
 ]
},
{
 id:'constructors',title:'Constructors & inheritance',summary:'Follow initialization from parent to child.',classes:['Device','Laptop extends Device'],relation:'Laptop inherits from Device. A Laptop instance contains its inherited state.',
 code:`class Device {
  String name;
  Device(String name) { this.name = name; }
}
class Laptop extends Device {
  int memory;
  Laptop(String name, int memory) {
    super(name);
    this.memory = memory;
  }
}
class Main {
  public static void main(String[] args) {
    Laptop work = new Laptop("Atlas", 16);
    System.out.println(work.name);
  }
}`,
 frames:[
 frame(5,'Read the relationship','Laptop extends Device and adds a memory field.',[],{}),
 frame(14,'Allocate the instance','The new expression allocates one Laptop. Reference fields default to null and int fields to zero. The assignment to work awaits construction.',[obj('l1','Laptop',{name:'null',memory:0})],{},['main()','Laptop("Atlas", 16)']),
 frame(8,'Call the parent constructor','super(name) invokes Device initialization on the same object.',[obj('l1','Laptop',{name:'null',memory:0})],{},['main()','Laptop("Atlas", 16)','Device("Atlas")']),
 frame(3,'Initialize inherited state','Device assigns the inherited name field.',[obj('l1','Laptop',{name:'Atlas',memory:0})],{},['main()','Laptop("Atlas", 16)','Device("Atlas")']),
 frame(9,'Initialize child state','After the parent constructor returns, Laptop assigns memory.',[obj('l1','Laptop',{name:'Atlas',memory:16})],{},['main()','Laptop("Atlas", 16)']),
 frame(15,'Use the constructed object','Construction finished and work now refers to l1. The inherited name is accessible here.',[obj('l1','Laptop',{name:'Atlas',memory:16})],{work:'l1'},['main()'],['Atlas']),
 ]
},
{
 id:'encapsulation',title:'Encapsulation',summary:'Protect state with a controlled method.',classes:['Account'],relation:'The balance field is private. deposit controls how the balance changes.',
 code:`class Account {
  private int balance = 100;
  void deposit(int amount) {
    if (amount > 0) {
      balance += amount;
    }
  }
  int getBalance() { return balance; }
}
class Main {
  public static void main(String[] args) {
    Account wallet = new Account();
    wallet.deposit(-20);
    wallet.deposit(50);
    System.out.println(wallet.getBalance());
  }
}`,
 frames:[
 frame(1,'Define a boundary','External code uses methods to interact with the private balance.',[],{}),
 frame(12,'Initialize the account','The field initializer sets balance to 100.',[obj('a1','Account',{'private balance':100})],{wallet:'a1'}),
 frame(4,'Reject an invalid deposit','For amount = -20, the condition is false. The method leaves balance unchanged.',[obj('a1','Account',{'private balance':100})],{wallet:'a1'},['main()','a1.deposit(-20)']),
 frame(4,'Accept a positive amount','For amount = 50, the condition is true.',[obj('a1','Account',{'private balance':100})],{wallet:'a1'},['main()','a1.deposit(50)']),
 frame(5,'Update through the method','The validated deposit changes balance to 150.',[obj('a1','Account',{'private balance':150})],{wallet:'a1'},['main()','a1.deposit(50)']),
 frame(15,'Read through an accessor','getBalance returns the value without exposing a public writable field.',[obj('a1','Account',{'private balance':150})],{wallet:'a1'},['main()'],['150']),
 ]
},
{
 id:'polymorphism',title:'Polymorphism & abstraction',summary:'One reference type. Different implementations.',classes:['abstract Shape','Circle extends Shape','Rectangle extends Shape'],relation:'Shape declares area(). Each concrete subclass supplies an implementation.',
 code:`abstract class Shape {
  abstract double area();
}
class Circle extends Shape {
  double radius = 2;
  double area() { return Math.PI * radius * radius; }
}
class Rectangle extends Shape {
  double width = 3, height = 4;
  double area() { return width * height; }
}
class Main {
  public static void main(String[] args) {
    Shape shape = new Circle();
    System.out.printf("%.2f%n", shape.area());
    shape = new Rectangle();
    System.out.printf("%.2f%n", shape.area());
  }
}`,
 frames:[
 frame(1,'Declare a shared contract','Shape is abstract. Its concrete subclasses implement area().',[],{}),
 frame(14,'Reference a Circle','The variable has declared type Shape. Its object has runtime type Circle.',[obj('s1','Circle',{radius:2})],{'shape · Shape':'s1'}),
 frame(6,'Dispatch to Circle.area','Java selects the overridden instance method using the runtime object type.',[obj('s1','Circle',{radius:2})],{'shape · Shape':'s1'},['main()','s1.area()']),
 frame(15,'Print the circle area','The result is approximately 12.5664, formatted here to two decimal places.',[obj('s1','Circle',{radius:2})],{'shape · Shape':'s1'},['main()'],['12.57']),
 frame(16,'Reassign the reference','shape now refers to a Rectangle. The Circle is unreachable in this example and eligible for garbage collection. Collection timing is unspecified.',[obj('s1','Circle',{radius:2}),obj('s2','Rectangle',{width:3,height:4})],{'shape · Shape':'s2'},['main()'],['12.57']),
 frame(10,'Dispatch to Rectangle.area','The same method call now executes Rectangle’s implementation.',[obj('s1','Circle',{radius:2}),obj('s2','Rectangle',{width:3,height:4})],{'shape · Shape':'s2'},['main()','s2.area()'],['12.57']),
 frame(17,'Compare the results','The reference type stayed Shape. The runtime object determined which area method ran.',[obj('s1','Circle',{radius:2}),obj('s2','Rectangle',{width:3,height:4})],{'shape · Shape':'s2'},['main()'],['12.57','12.00']),
 ]
},
]
