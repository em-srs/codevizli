import type { Lesson } from "./lessons"
export const extended: Lesson[] = [
  {
    "id": "multilevel",
    "title": "Multilevel inheritance",
    "summary": "Trace a three-generation class chain.",
    "language": "Java",
    "group": "Inheritance",
    "classes": [
      "Entity",
      "Employee",
      "Manager"
    ],
    "links": [
      {
        "from": "Employee",
        "to": "Entity",
        "label": "extends"
      },
      {
        "from": "Manager",
        "to": "Employee",
        "label": "extends"
      }
    ],
    "relation": "Trace a three-generation class chain.",
    "code": "class Entity {\n  String name = \"Mira\";\n}\nclass Employee extends Entity {\n  int salary = 60000;\n}\nclass Manager extends Employee {\n  int teamSize = 4;\n  String describe() { return name + \" leads \" + teamSize; }\n}\nclass Main {\n  public static void main(String[] args) {\n    Manager lead = new Manager();\n    System.out.println(lead.describe());\n  }\n}",
    "frames": [
      {
        "line": 1,
        "title": "Start with a base class",
        "note": "Entity supplies the name field. Employee extends Entity, and Manager extends Employee.",
        "focus": "Entity",
        "objects": [],
        "refs": {},
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 13,
        "title": "One instance, inherited fields",
        "note": "One Manager instance includes fields declared at all three levels. This diagram is a type hierarchy, not three allocated objects.",
        "focus": "Manager",
        "objects": [
          {
            "id": "m",
            "type": "Manager",
            "fields": {
              "name": "Mira",
              "salary": 60000,
              "teamSize": 4
            }
          }
        ],
        "refs": {
          "lead": "m"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 9,
        "title": "Use inherited state",
        "note": "Manager.describe reads name from Entity and teamSize from Manager. Access is legal here because these classes share the default package.",
        "focus": "Manager",
        "objects": [
          {
            "id": "m",
            "type": "Manager",
            "fields": {
              "name": "Mira",
              "salary": 60000,
              "teamSize": 4
            }
          }
        ],
        "refs": {
          "lead": "m"
        },
        "stack": [
          "main()",
          "m.describe()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 14,
        "title": "Return to the caller",
        "note": "The call returns a description formed from state across the inheritance chain.",
        "focus": "Manager",
        "objects": [
          {
            "id": "m",
            "type": "Manager",
            "fields": {
              "name": "Mira",
              "salary": 60000,
              "teamSize": 4
            }
          }
        ],
        "refs": {
          "lead": "m"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "Mira leads 4"
        ],
        "phase": "Runtime"
      }
    ],
    "question": {
      "prompt": "How many Manager/Employee/Entity objects did new Manager() create?",
      "choices": [
        "One object with inherited state",
        "Three independent objects",
        "Only an Entity"
      ],
      "answer": 0,
      "explanation": "There is one Manager instance, including its inherited fields."
    }
  },
  {
    "id": "hierarchical",
    "title": "Hierarchical inheritance",
    "summary": "Two subclasses share a parent and behave differently.",
    "language": "Java",
    "group": "Inheritance",
    "classes": [
      "Animal",
      "Cat",
      "Dog"
    ],
    "links": [
      {
        "from": "Cat",
        "to": "Animal",
        "label": "extends"
      },
      {
        "from": "Dog",
        "to": "Animal",
        "label": "extends"
      }
    ],
    "relation": "Two subclasses share a parent and behave differently.",
    "code": "class Animal {\n  String speak() { return \"...\"; }\n}\nclass Cat extends Animal {\n  @Override String speak() { return \"meow\"; }\n}\nclass Dog extends Animal {\n  @Override String speak() { return \"woof\"; }\n}\nclass Main {\n  public static void main(String[] args) {\n    Animal cat = new Cat();\n    Animal dog = new Dog();\n    System.out.println(cat.speak());\n    System.out.println(dog.speak());\n  }\n}",
    "frames": [
      {
        "line": 1,
        "title": "A common parent",
        "note": "Animal defines a method available through an Animal reference.",
        "focus": "Animal",
        "objects": [],
        "refs": {},
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 12,
        "title": "Create a Cat",
        "note": "The reference type is Animal, while the object type is Cat.",
        "focus": "Cat",
        "objects": [
          {
            "id": "c",
            "type": "Cat",
            "fields": {}
          }
        ],
        "refs": {
          "cat · Animal": "c"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 13,
        "title": "Create a sibling subtype",
        "note": "Cat and Dog both inherit Animal. Neither inherits from the other.",
        "focus": "Dog",
        "objects": [
          {
            "id": "c",
            "type": "Cat",
            "fields": {}
          },
          {
            "id": "d",
            "type": "Dog",
            "fields": {}
          }
        ],
        "refs": {
          "cat · Animal": "c",
          "dog · Animal": "d"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 14,
        "title": "Dispatch to Cat",
        "note": "The runtime Cat object supplies speak().",
        "focus": "Cat",
        "objects": [
          {
            "id": "c",
            "type": "Cat",
            "fields": {}
          },
          {
            "id": "d",
            "type": "Dog",
            "fields": {}
          }
        ],
        "refs": {
          "cat · Animal": "c",
          "dog · Animal": "d"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "meow"
        ],
        "phase": "Runtime"
      },
      {
        "line": 15,
        "title": "Dispatch to Dog",
        "note": "The same parent method contract supports another implementation.",
        "focus": "Dog",
        "objects": [
          {
            "id": "c",
            "type": "Cat",
            "fields": {}
          },
          {
            "id": "d",
            "type": "Dog",
            "fields": {}
          }
        ],
        "refs": {
          "cat · Animal": "c",
          "dog · Animal": "d"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "meow",
          "woof"
        ],
        "phase": "Runtime"
      }
    ]
  },
  {
    "id": "multiple",
    "title": "Multiple inheritance",
    "summary": "One C++ class combines two base classes.",
    "language": "C++",
    "group": "Inheritance",
    "classes": [
      "Printer",
      "Scanner",
      "Copier"
    ],
    "links": [
      {
        "from": "Copier",
        "to": "Printer",
        "label": "public base"
      },
      {
        "from": "Copier",
        "to": "Scanner",
        "label": "public base"
      }
    ],
    "relation": "One C++ class combines two base classes.",
    "code": "#include <iostream>\nstruct Printer {\n  void print() { std::cout << \"printing\\n\"; }\n};\nstruct Scanner {\n  void scan() { std::cout << \"scanning\\n\"; }\n};\nstruct Copier : public Printer, public Scanner {\n  void copy() { scan(); print(); }\n};\nint main() {\n  Copier machine;\n  machine.copy();\n}",
    "frames": [
      {
        "line": 8,
        "title": "Combine capabilities",
        "note": "C++ permits multiple class bases. Java classes have a single class superclass, with multiple interfaces available for contracts.",
        "focus": "Copier",
        "objects": [],
        "refs": {},
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 12,
        "title": "Construct one complete object",
        "note": "machine contains Printer and Scanner base subobjects.",
        "focus": "Copier",
        "objects": [
          {
            "id": "c",
            "type": "Copier",
            "fields": {
              "Printer base": "present",
              "Scanner base": "present"
            }
          }
        ],
        "refs": {
          "machine": "c"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 6,
        "title": "Use the Scanner base",
        "note": "copy() calls the inherited scan method.",
        "focus": "Scanner",
        "objects": [
          {
            "id": "c",
            "type": "Copier",
            "fields": {
              "Printer base": "present",
              "Scanner base": "present"
            }
          }
        ],
        "refs": {
          "machine": "c"
        },
        "stack": [
          "main()",
          "c.copy()",
          "Scanner::scan()"
        ],
        "output": [
          "scanning"
        ],
        "phase": "Runtime"
      },
      {
        "line": 3,
        "title": "Use the Printer base",
        "note": "The call then prints through the other base.",
        "focus": "Printer",
        "objects": [
          {
            "id": "c",
            "type": "Copier",
            "fields": {
              "Printer base": "present",
              "Scanner base": "present"
            }
          }
        ],
        "refs": {
          "machine": "c"
        },
        "stack": [
          "main()",
          "c.copy()",
          "Printer::print()"
        ],
        "output": [
          "scanning",
          "printing"
        ],
        "phase": "Runtime"
      },
      {
        "line": 13,
        "title": "Return after both operations",
        "note": "Two base-class capabilities cooperate within one Copier.",
        "focus": "Copier",
        "objects": [
          {
            "id": "c",
            "type": "Copier",
            "fields": {
              "Printer base": "present",
              "Scanner base": "present"
            }
          }
        ],
        "refs": {
          "machine": "c"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "scanning",
          "printing"
        ],
        "phase": "Runtime"
      }
    ]
  },
  {
    "id": "diamond",
    "title": "Diamond & virtual inheritance",
    "summary": "Share a common base through two inheritance paths.",
    "language": "C++",
    "group": "Inheritance",
    "classes": [
      "Device",
      "Printer",
      "Scanner",
      "AllInOne"
    ],
    "links": [
      {
        "from": "Printer",
        "to": "Device",
        "label": "virtual base"
      },
      {
        "from": "Scanner",
        "to": "Device",
        "label": "virtual base"
      },
      {
        "from": "AllInOne",
        "to": "Printer",
        "label": "public base"
      },
      {
        "from": "AllInOne",
        "to": "Scanner",
        "label": "public base"
      }
    ],
    "relation": "Share a common base through two inheritance paths.",
    "code": "#include <iostream>\nstruct Device { int serial = 7; };\nstruct Printer : virtual Device {};\nstruct Scanner : virtual Device {};\nstruct AllInOne : Printer, Scanner {};\nint main() {\n  AllInOne machine;\n  machine.serial = 42;\n  std::cout << machine.serial;\n}",
    "frames": [
      {
        "line": 2,
        "title": "Find the diamond",
        "note": "AllInOne reaches Device through Printer and Scanner. This combines multiple and hierarchical inheritance.",
        "focus": "Device",
        "objects": [],
        "refs": {},
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 3,
        "title": "Share the common base",
        "note": "Both branches use virtual inheritance. The most-derived object has one shared Device base subobject.",
        "focus": "Printer",
        "objects": [],
        "refs": {},
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 7,
        "title": "Build the complete object",
        "note": "The constructor for the most-derived type initializes the virtual base. The shared serial starts at 7.",
        "focus": "AllInOne",
        "objects": [
          {
            "id": "a",
            "type": "AllInOne",
            "fields": {
              "shared Device.serial": 7
            }
          }
        ],
        "refs": {
          "machine": "a"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 8,
        "title": "Update the shared state",
        "note": "Both base paths reach the same serial field. Without virtual inheritance on these paths, two Device subobjects would exist and unqualified serial would be ambiguous.",
        "focus": "Device",
        "objects": [
          {
            "id": "a",
            "type": "AllInOne",
            "fields": {
              "shared Device.serial": 42
            }
          }
        ],
        "refs": {
          "machine": "a"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 9,
        "title": "Read the unambiguous field",
        "note": "Virtual inheritance concerns shared base state. Virtual methods concern runtime dispatch. They solve different problems.",
        "focus": "AllInOne",
        "objects": [
          {
            "id": "a",
            "type": "AllInOne",
            "fields": {
              "shared Device.serial": 42
            }
          }
        ],
        "refs": {
          "machine": "a"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "42"
        ],
        "phase": "Runtime"
      }
    ],
    "question": {
      "prompt": "Why is serial unambiguous here?",
      "choices": [
        "Device is abstract",
        "Both branches virtually inherit Device",
        "serial is static"
      ],
      "answer": 1,
      "explanation": "Virtual base inheritance gives AllInOne one shared Device subobject."
    }
  },
  {
    "id": "overloading",
    "title": "Compile-time polymorphism",
    "summary": "Choose an overloaded method using declared argument types.",
    "language": "Java",
    "group": "Polymorphism",
    "classes": [
      "Formatter",
      "Main"
    ],
    "links": [
      {
        "from": "Main",
        "to": "Formatter",
        "label": "calls overloads"
      }
    ],
    "relation": "Choose an overloaded method using declared argument types.",
    "code": "class Formatter {\n  static String show(Object x) { return \"Object overload\"; }\n  static String show(String x) { return \"String overload\"; }\n}\nclass Main {\n  public static void main(String[] args) {\n    Object value = \"hello\";\n    System.out.println(Formatter.show(value));\n    System.out.println(Formatter.show(\"hello\"));\n  }\n}",
    "frames": [
      {
        "line": 2,
        "title": "Discover the overload set",
        "note": "Two methods have the same name and different parameter types. Return type alone cannot distinguish Java overloads.",
        "focus": "Formatter",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 8,
        "title": "Resolve using the declared type",
        "note": "value is declared Object. Overload resolution selects show(Object), even though the value refers to a String.",
        "focus": "Formatter",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 9,
        "title": "Resolve the String expression",
        "note": "The string literal has type String, so the more specific show(String) overload is selected.",
        "focus": "Formatter",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 7,
        "title": "Create the reference",
        "note": "At runtime value refers to a String. The already-selected overload signatures do not change.",
        "focus": "Main",
        "objects": [
          {
            "id": "s",
            "type": "String",
            "fields": {
              "text": "hello"
            }
          }
        ],
        "refs": {
          "value": "s"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 8,
        "title": "Execute show(Object)",
        "note": "The selected static method returns its label.",
        "focus": "Formatter",
        "objects": [
          {
            "id": "s",
            "type": "String",
            "fields": {
              "text": "hello"
            }
          }
        ],
        "refs": {
          "value": "s"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "Object overload"
        ],
        "phase": "Runtime"
      },
      {
        "line": 9,
        "title": "Execute show(String)",
        "note": "This call executes the other selected signature.",
        "focus": "Formatter",
        "objects": [
          {
            "id": "s",
            "type": "String",
            "fields": {
              "text": "hello"
            }
          }
        ],
        "refs": {
          "value": "s"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "Object overload",
          "String overload"
        ],
        "phase": "Runtime"
      }
    ],
    "question": {
      "prompt": "What does show(value) select when value is declared Object?",
      "choices": [
        "show(String)",
        "show(Object)",
        "Both methods"
      ],
      "answer": 1,
      "explanation": "Overload resolution uses compile-time types, not the runtime class of the referenced object."
    }
  },
  {
    "id": "virtual",
    "title": "Virtual vs non-virtual functions",
    "summary": "Compare binding through a base reference.",
    "language": "C++",
    "group": "Polymorphism",
    "classes": [
      "Base",
      "Derived",
      "main"
    ],
    "links": [
      {
        "from": "Derived",
        "to": "Base",
        "label": "public base"
      },
      {
        "from": "main",
        "to": "Base",
        "label": "Base& view"
      }
    ],
    "relation": "Compare binding through a base reference.",
    "code": "#include <iostream>\nstruct Base {\n  void plain() { std::cout << \"Base plain\\n\"; }\n  virtual void speak() { std::cout << \"Base speak\\n\"; }\n  virtual ~Base() = default;\n};\nstruct Derived : Base {\n  void plain() { std::cout << \"Derived plain\\n\"; }\n  void speak() override { std::cout << \"Derived speak\\n\"; }\n};\nint main() {\n  Derived item;\n  Base& view = item;\n  view.plain();\n  view.speak();\n}",
    "frames": [
      {
        "line": 3,
        "title": "Non-virtual binding",
        "note": "The expression view has static type Base&. The non-virtual plain call binds to Base::plain.",
        "focus": "Base",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 12,
        "title": "Construct a Derived",
        "note": "One automatic Derived object is created.",
        "focus": "Derived",
        "objects": [
          {
            "id": "d",
            "type": "Derived",
            "fields": {}
          }
        ],
        "refs": {
          "item": "d"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 13,
        "title": "Alias the base view",
        "note": "view refers to the same complete object through its Base subobject.",
        "focus": "Base",
        "objects": [
          {
            "id": "d",
            "type": "Derived",
            "fields": {}
          }
        ],
        "refs": {
          "item": "d",
          "view · Base&": "d"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 14,
        "title": "Use static binding",
        "note": "plain is non-virtual. Derived declaring a same-name method does not change this call.",
        "focus": "Base",
        "objects": [
          {
            "id": "d",
            "type": "Derived",
            "fields": {}
          }
        ],
        "refs": {
          "item": "d",
          "view · Base&": "d"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "Base plain"
        ],
        "phase": "Runtime"
      },
      {
        "line": 15,
        "title": "Use dynamic dispatch",
        "note": "speak is virtual. The final overrider is Derived::speak.",
        "focus": "Derived",
        "objects": [
          {
            "id": "d",
            "type": "Derived",
            "fields": {}
          }
        ],
        "refs": {
          "item": "d",
          "view · Base&": "d"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "Base plain",
          "Derived speak"
        ],
        "phase": "Runtime"
      }
    ]
  },
  {
    "id": "access",
    "title": "Public, protected & private",
    "summary": "Inspect which caller can reach each member.",
    "language": "C++",
    "group": "Encapsulation",
    "classes": [
      "Vault",
      "AuditVault",
      "main"
    ],
    "links": [
      {
        "from": "AuditVault",
        "to": "Vault",
        "label": "public base"
      },
      {
        "from": "main",
        "to": "AuditVault",
        "label": "public API"
      }
    ],
    "relation": "Inspect which caller can reach each member.",
    "code": "#include <iostream>\nclass Vault {\nprivate:\n  int pin = 1234;\nprotected:\n  int balance = 80;\npublic:\n  int read() const { return balance; }\n};\nclass AuditVault : public Vault {\npublic:\n  int audit() const { return balance; }\n  // int reveal() { return pin; } // invalid: private\n};\nint main() {\n  AuditVault v;\n  std::cout << v.audit() << \"\\n\";\n  std::cout << v.read();\n  // std::cout << v.balance; // invalid: protected\n}",
    "frames": [
      {
        "line": 4,
        "title": "Private state",
        "note": "Only Vault members and its explicitly declared friends may directly access pin.",
        "focus": "Vault",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 12,
        "title": "Protected access in a subclass",
        "note": "AuditVault may access the inherited protected balance in this member function.",
        "focus": "AuditVault",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 13,
        "title": "A rejected alternative",
        "note": "The commented reveal definition would fail to compile because pin is private to Vault. It does not execute.",
        "focus": "Vault",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 16,
        "title": "Create the object",
        "note": "The inspector can explain private fields even though client code cannot directly access them.",
        "focus": "AuditVault",
        "objects": [
          {
            "id": "v",
            "type": "AuditVault",
            "fields": {
              "private pin": 1234,
              "protected balance": 80
            }
          }
        ],
        "refs": {
          "v": "v"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 17,
        "title": "Call a public member",
        "note": "main can call audit(), whose implementation may read protected state.",
        "focus": "AuditVault",
        "objects": [
          {
            "id": "v",
            "type": "AuditVault",
            "fields": {
              "private pin": 1234,
              "protected balance": 80
            }
          }
        ],
        "refs": {
          "v": "v"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "80"
        ],
        "phase": "Runtime"
      },
      {
        "line": 18,
        "title": "Use the inherited public API",
        "note": "read remains public under public inheritance. Direct v.balance access would be rejected.",
        "focus": "Vault",
        "objects": [
          {
            "id": "v",
            "type": "AuditVault",
            "fields": {
              "private pin": 1234,
              "protected balance": 80
            }
          }
        ],
        "refs": {
          "v": "v"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "80",
          "80"
        ],
        "phase": "Runtime"
      }
    ]
  },
  {
    "id": "friend",
    "title": "Friend functions",
    "summary": "Grant one non-member function private access.",
    "language": "C++",
    "group": "Encapsulation",
    "classes": [
      "Box",
      "inspect(Box)",
      "main"
    ],
    "links": [
      {
        "from": "Box",
        "to": "inspect(Box)",
        "label": "grants friendship"
      },
      {
        "from": "main",
        "to": "inspect(Box)",
        "label": "calls"
      }
    ],
    "relation": "Grant one non-member function private access.",
    "code": "#include <iostream>\nclass Box {\n  int secret = 42;\n  friend int inspect(const Box&);\n};\nint inspect(const Box& b) {\n  return b.secret;\n}\nint main() {\n  Box box;\n  std::cout << inspect(box);\n}",
    "frames": [
      {
        "line": 4,
        "title": "Grant explicit access",
        "note": "Box grants inspect access to private members. inspect remains a non-member function. Friendship is neither inherited, transitive nor automatically mutual.",
        "focus": "Box",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 10,
        "title": "Construct the box",
        "note": "secret is private by default in a C++ class.",
        "focus": "Box",
        "objects": [
          {
            "id": "b",
            "type": "Box",
            "fields": {
              "private secret": 42
            }
          }
        ],
        "refs": {
          "box": "b"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 7,
        "title": "Read as a friend",
        "note": "The friend function takes a const reference to the same Box. It may read secret without becoming a Box member.",
        "focus": "inspect(Box)",
        "objects": [
          {
            "id": "b",
            "type": "Box",
            "fields": {
              "private secret": 42
            }
          }
        ],
        "refs": {
          "box": "b",
          "b · const Box&": "b"
        },
        "stack": [
          "main()",
          "inspect(box)"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 11,
        "title": "Return to the caller",
        "note": "Ordinary client code still cannot directly read box.secret.",
        "focus": "main",
        "objects": [
          {
            "id": "b",
            "type": "Box",
            "fields": {
              "private secret": 42
            }
          }
        ],
        "refs": {
          "box": "b"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "42"
        ],
        "phase": "Runtime"
      }
    ]
  },
  {
    "id": "interfaces",
    "title": "Interfaces & multiple contracts",
    "summary": "One Java object fulfills two interface contracts.",
    "language": "Java",
    "group": "Abstraction",
    "classes": [
      "Printable",
      "Scannable",
      "OfficeMachine"
    ],
    "links": [
      {
        "from": "OfficeMachine",
        "to": "Printable",
        "label": "implements"
      },
      {
        "from": "OfficeMachine",
        "to": "Scannable",
        "label": "implements"
      }
    ],
    "relation": "One Java object fulfills two interface contracts.",
    "code": "interface Printable { String print(); }\ninterface Scannable { String scan(); }\nclass OfficeMachine implements Printable, Scannable {\n  public String print() { return \"printed\"; }\n  public String scan() { return \"scanned\"; }\n}\nclass Main {\n  public static void main(String[] args) {\n    OfficeMachine machine = new OfficeMachine();\n    Printable printer = machine;\n    Scannable scanner = machine;\n    System.out.println(printer.print());\n    System.out.println(scanner.scan());\n  }\n}",
    "frames": [
      {
        "line": 1,
        "title": "Define capabilities",
        "note": "Interfaces define contracts. These two interfaces declare methods without instance state.",
        "focus": "Printable",
        "objects": [],
        "refs": {},
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 9,
        "title": "Create an implementation",
        "note": "One OfficeMachine implements both contracts.",
        "focus": "OfficeMachine",
        "objects": [
          {
            "id": "m",
            "type": "OfficeMachine",
            "fields": {}
          }
        ],
        "refs": {
          "machine": "m"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 10,
        "title": "View as Printable",
        "note": "The interface reference points to the same object.",
        "focus": "Printable",
        "objects": [
          {
            "id": "m",
            "type": "OfficeMachine",
            "fields": {}
          }
        ],
        "refs": {
          "machine": "m",
          "printer": "m"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 11,
        "title": "View as Scannable",
        "note": "Changing reference type does not duplicate the object.",
        "focus": "Scannable",
        "objects": [
          {
            "id": "m",
            "type": "OfficeMachine",
            "fields": {}
          }
        ],
        "refs": {
          "machine": "m",
          "printer": "m",
          "scanner": "m"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 12,
        "title": "Call through the first contract",
        "note": "The runtime implementation comes from OfficeMachine.",
        "focus": "OfficeMachine",
        "objects": [
          {
            "id": "m",
            "type": "OfficeMachine",
            "fields": {}
          }
        ],
        "refs": {
          "machine": "m",
          "printer": "m",
          "scanner": "m"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "printed"
        ],
        "phase": "Runtime"
      },
      {
        "line": 13,
        "title": "Call through the second contract",
        "note": "The second interface exposes another capability on the same object.",
        "focus": "OfficeMachine",
        "objects": [
          {
            "id": "m",
            "type": "OfficeMachine",
            "fields": {}
          }
        ],
        "refs": {
          "machine": "m",
          "printer": "m",
          "scanner": "m"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "printed",
          "scanned"
        ],
        "phase": "Runtime"
      }
    ]
  },
  {
    "id": "pure-virtual",
    "title": "Abstract classes & pure virtuals",
    "summary": "Define a required operation without a concrete base implementation.",
    "language": "C++",
    "group": "Abstraction",
    "classes": [
      "Shape",
      "Square",
      "main"
    ],
    "links": [
      {
        "from": "Square",
        "to": "Shape",
        "label": "implements area()"
      },
      {
        "from": "main",
        "to": "Shape",
        "label": "Shape& contract"
      }
    ],
    "relation": "Define a required operation without a concrete base implementation.",
    "code": "#include <iostream>\nstruct Shape {\n  virtual int area() const = 0;\n  virtual ~Shape() = default;\n};\nstruct Square : Shape {\n  int side = 4;\n  int area() const override { return side * side; }\n};\nint main() {\n  // Shape invalid; // abstract class: cannot instantiate\n  Square square;\n  Shape& shape = square;\n  std::cout << shape.area();\n}",
    "frames": [
      {
        "line": 3,
        "title": "Declare a required operation",
        "note": "The pure virtual declaration makes Shape abstract. A concrete subclass must provide a final implementation.",
        "focus": "Shape",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 11,
        "title": "Prevent incomplete objects",
        "note": "The commented declaration would fail compilation. An abstract class can still be used as a reference or pointer type.",
        "focus": "Shape",
        "objects": [],
        "refs": {},
        "stack": [],
        "output": [],
        "phase": "Compile time"
      },
      {
        "line": 12,
        "title": "Create a concrete instance",
        "note": "Square implements area and has a side field.",
        "focus": "Square",
        "objects": [
          {
            "id": "s",
            "type": "Square",
            "fields": {
              "side": 4
            }
          }
        ],
        "refs": {
          "square": "s"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 13,
        "title": "Use the abstract contract",
        "note": "The reference points to the Square through Shape.",
        "focus": "Shape",
        "objects": [
          {
            "id": "s",
            "type": "Square",
            "fields": {
              "side": 4
            }
          }
        ],
        "refs": {
          "square": "s",
          "shape": "s"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 8,
        "title": "Execute the implementation",
        "note": "Virtual dispatch selects Square::area, which computes 4 × 4.",
        "focus": "Square",
        "objects": [
          {
            "id": "s",
            "type": "Square",
            "fields": {
              "side": 4
            }
          }
        ],
        "refs": {
          "square": "s",
          "shape": "s"
        },
        "stack": [
          "main()",
          "s.area()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 14,
        "title": "Observe the result",
        "note": "Clients can use the abstract contract while the concrete class supplies behavior.",
        "focus": "main",
        "objects": [
          {
            "id": "s",
            "type": "Square",
            "fields": {
              "side": 4
            }
          }
        ],
        "refs": {
          "square": "s",
          "shape": "s"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "16"
        ],
        "phase": "Runtime"
      }
    ]
  },
  {
    "id": "composition",
    "title": "Composition & collaboration",
    "summary": "Follow a method call from one object into another.",
    "language": "Java",
    "group": "Relationships",
    "classes": [
      "Engine",
      "Car",
      "Main"
    ],
    "links": [
      {
        "from": "Car",
        "to": "Engine",
        "label": "owns"
      },
      {
        "from": "Main",
        "to": "Car",
        "label": "calls start()"
      }
    ],
    "relation": "Follow a method call from one object into another.",
    "code": "class Engine {\n  boolean running = false;\n  void start() { running = true; }\n}\nclass Car {\n  private final Engine engine = new Engine();\n  void start() { engine.start(); }\n}\nclass Main {\n  public static void main(String[] args) {\n    Car car = new Car();\n    car.start();\n  }\n}",
    "frames": [
      {
        "line": 5,
        "title": "Choose composition",
        "note": "Car has an Engine. It delegates work to that object instead of inheriting from Engine.",
        "focus": "Car",
        "objects": [],
        "refs": {},
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 11,
        "title": "Create collaborating objects",
        "note": "The field initializer creates a distinct Engine referenced privately by the Car.",
        "focus": "Car",
        "objects": [
          {
            "id": "c",
            "type": "Car",
            "fields": {
              "engine": "→ e"
            }
          },
          {
            "id": "e",
            "type": "Engine",
            "fields": {
              "running": "false"
            }
          }
        ],
        "refs": {
          "car": "c",
          "c.engine": "e"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 7,
        "title": "Delegate the operation",
        "note": "The Car start method forwards the request to its engine.",
        "focus": "Car",
        "objects": [
          {
            "id": "c",
            "type": "Car",
            "fields": {
              "engine": "→ e"
            }
          },
          {
            "id": "e",
            "type": "Engine",
            "fields": {
              "running": "false"
            }
          }
        ],
        "refs": {
          "car": "c",
          "c.engine": "e"
        },
        "stack": [
          "main()",
          "c.start()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 3,
        "title": "Update the collaborator",
        "note": "The Engine changes its own running field.",
        "focus": "Engine",
        "objects": [
          {
            "id": "c",
            "type": "Car",
            "fields": {
              "engine": "→ e"
            }
          },
          {
            "id": "e",
            "type": "Engine",
            "fields": {
              "running": "true"
            }
          }
        ],
        "refs": {
          "car": "c",
          "c.engine": "e"
        },
        "stack": [
          "main()",
          "c.start()",
          "e.start()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 12,
        "title": "Return through both callers",
        "note": "The Engine call returns to Car, then Car returns to main. Java garbage collection does not promise immediate destruction when a reference disappears.",
        "focus": "Car",
        "objects": [
          {
            "id": "c",
            "type": "Car",
            "fields": {
              "engine": "→ e"
            }
          },
          {
            "id": "e",
            "type": "Engine",
            "fields": {
              "running": "true"
            }
          }
        ],
        "refs": {
          "car": "c",
          "c.engine": "e"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      }
    ],
    "question": {
      "prompt": "Which statement describes Car and Engine?",
      "choices": [
        "Car is an Engine",
        "Car holds a reference to an Engine",
        "Both names refer to one object"
      ],
      "answer": 1,
      "explanation": "Composition connects distinct collaborating objects. Inheritance expresses a subtype relationship."
    }
  },
  {
    "id": "aggregation",
    "title": "Aggregation & shared references",
    "summary": "Share one collaborator between two containers.",
    "language": "Java",
    "group": "Relationships",
    "classes": [
      "Teacher",
      "Department",
      "Main"
    ],
    "links": [
      {
        "from": "Department",
        "to": "Teacher",
        "label": "references"
      },
      {
        "from": "Main",
        "to": "Teacher",
        "label": "creates independently"
      }
    ],
    "relation": "Share one collaborator between two containers.",
    "code": "class Teacher { String name = \"Asha\"; }\nclass Department {\n  Teacher mentor;\n  Department(Teacher mentor) { this.mentor = mentor; }\n}\nclass Main {\n  public static void main(String[] args) {\n    Teacher teacher = new Teacher();\n    Department cs = new Department(teacher);\n    Department maths = new Department(teacher);\n    cs = null;\n    System.out.println(maths.mentor.name);\n  }\n}",
    "frames": [
      {
        "line": 8,
        "title": "Create an independent collaborator",
        "note": "The Teacher is created outside either Department.",
        "focus": "Teacher",
        "objects": [
          {
            "id": "t",
            "type": "Teacher",
            "fields": {
              "name": "Asha"
            }
          }
        ],
        "refs": {
          "teacher": "t"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 9,
        "title": "Pass a reference",
        "note": "cs refers to a Department whose mentor refers to the existing Teacher.",
        "focus": "Department",
        "objects": [
          {
            "id": "t",
            "type": "Teacher",
            "fields": {
              "name": "Asha"
            }
          },
          {
            "id": "c",
            "type": "Department",
            "fields": {
              "mentor": "→ t"
            }
          }
        ],
        "refs": {
          "teacher": "t",
          "cs": "c",
          "c.mentor": "t"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 10,
        "title": "Share the same Teacher",
        "note": "Both Departments refer to t. No Teacher is copied. Aggregation describes this design relationship rather than a Java keyword.",
        "focus": "Department",
        "objects": [
          {
            "id": "t",
            "type": "Teacher",
            "fields": {
              "name": "Asha"
            }
          },
          {
            "id": "c",
            "type": "Department",
            "fields": {
              "mentor": "→ t"
            }
          },
          {
            "id": "m",
            "type": "Department",
            "fields": {
              "mentor": "→ t"
            }
          }
        ],
        "refs": {
          "teacher": "t",
          "cs": "c",
          "maths": "m",
          "c.mentor": "t",
          "m.mentor": "t"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 11,
        "title": "Drop one client reference",
        "note": "The first Department becomes unreachable in this example. Teacher remains reachable through teacher and maths.mentor. Collection timing is unspecified.",
        "focus": "Main",
        "objects": [
          {
            "id": "t",
            "type": "Teacher",
            "fields": {
              "name": "Asha"
            }
          },
          {
            "id": "c",
            "type": "Department",
            "fields": {
              "mentor": "→ t"
            }
          },
          {
            "id": "m",
            "type": "Department",
            "fields": {
              "mentor": "→ t"
            }
          }
        ],
        "refs": {
          "teacher": "t",
          "maths": "m",
          "c.mentor": "t",
          "m.mentor": "t"
        },
        "stack": [
          "main()"
        ],
        "output": [],
        "phase": "Runtime"
      },
      {
        "line": 12,
        "title": "Continue using shared state",
        "note": "The remaining Department can still use its mentor.",
        "focus": "Teacher",
        "objects": [
          {
            "id": "t",
            "type": "Teacher",
            "fields": {
              "name": "Asha"
            }
          },
          {
            "id": "c",
            "type": "Department",
            "fields": {
              "mentor": "→ t"
            }
          },
          {
            "id": "m",
            "type": "Department",
            "fields": {
              "mentor": "→ t"
            }
          }
        ],
        "refs": {
          "teacher": "t",
          "maths": "m",
          "c.mentor": "t",
          "m.mentor": "t"
        },
        "stack": [
          "main()"
        ],
        "output": [
          "Asha"
        ],
        "phase": "Runtime"
      }
    ]
  }
]
