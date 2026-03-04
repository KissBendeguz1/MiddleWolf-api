import mysql from "mysql";
import express, { response } from "express";
import cors from "cors";
const app = express();

app.use(
  cors({
    origin: "*", // change to specific domain in production
    methods: ["GET", "POST", "PUT", "DELETE"],
  }),
);
app.use(express.json());

const connection = mysql.createConnection({
  host: "78.92.125.103",
  user: "LBDev",
  password: "LBDev",
  database: "MiddleWolf",
});

connection.connect((err) => {
  if (err) {
    console.error("Hiba a kapcsolódás során: " + err.stack);
    return;
  } else {
    console.log(
      "Sikeresen csatlakozva az adatbázishoz, azonosító: " +
        connection.threadId,
    );
  }
});

app.post("/api/createUser", (req, res) => {
  const { username, email, mobile, password, type } = req.body;
  console.log("Regisztrációs adatok:", {
    username,
    email,
    mobile,
    password,
    type,
  });
  if (
    username != null &&
    username.trim() !== "" &&
    email != null &&
    email.trim() !== "" &&
    mobile != null &&
    mobile.trim() !== "" &&
    password != null &&
    password.trim() !== "" &&
    type != null &&
    type.trim() !== ""
  ) {
    connection.query(
      "INSERT INTO Profilok (Name, Email, Mobile, Password, Type) VALUES (?, ?, ?, ?, ?)",
      [username, email, mobile, password, type],
      (err, results) => {
        if (err) {
          console.error("Hiba a felhasználó létrehozása során: " + err.stack);
          res.status(500).send("Hiba a felhasználó létrehozása során");
          console.log("Hiba a felhasználó létrehozása során: " + err.stack);
        } else {
          res.json({
            message: "Felhasználó sikeresen létrehozva",
            userId: results.insertId,
          });
          console.log("Felhasználó sikeresen létrehozva, ID: ");
        }
      },
    );
  } else {
    res.status(400).send("Kérem töltse ki az összes mezőt!");
    console.log(
      "Siekrtelen regisztracio. Nem toltott ki minden mezot Kérem töltse ki az összes mezőt!",
    );
  }
});

app.post("/api/login", (req, res) => {
  const { username, email, password } = req.body;
  console.log("Bejelentkezési adatok:", { username, email, password });
  connection.query(
    "SELECT * FROM Profilok WHERE Name=? AND Email = ? AND Password = ?",
    [username, email, password],
    (err, results) => {
      if (err) {
        console.error("Hiba a bejelentkezés során: " + err.stack);
        res.status(500).send("Hiba a bejelentkezés során");
      } else {
        if (results.length > 0) {
          res.json({
            message: "Sikeres bejelentkezés",
            user: results[0],
            type: results[0].Type,
          });
          console.log("Sikeres bejelentkezés, felhasználó: ", results[0]);
        } else {
          res
            .status(401)
            .send(
              `Hibás email, név vagy jelszó uname ${username} email ${email} pw ${password}`,
            );
          console.log(
            `Hibás email, név vagy jelszó uname ${username} email ${email} pw ${password}`,
          );
        }
      }
    },
  );
});

app.get("/api/profiles", (req, res) => {
  connection.query("SELECT * FROM Profilok", (err, results) => {
    if (err) {
      console.error("Hiba a felhasználók lekérdezése során: " + err.stack);
      res.status(500).send("Hiba a felhasználók lekérdezése során");
    } else {
      res.json({ users: results });
    }
  });
});

app.post("/api/profiles/id/", (req, res) => {

  const { id } = req.body
  console.log("Lekérdezett profil ID: ", id);

  connection.query(
    "SELECT * FROM Profilok WHERE ID=?",
    [id],
    (err, results) => {
      if (err) {
        console.error("Hiba a profil lekérdezése során: " + err.stack);
        res.status(500).send("Hiba a profil lekérdezése során");
      } else {
        res.json({ user: results[0] });
      }
    },
  );
});

app.post("/api/profiles/notEmployed/", (req, res) => { 

});

app.post("/api/availableEmployees/private/", (req, res) => {
  console.log("Lekérdezett elérhető alkalmazottak (private profil, nem alkalmazott)");

  // Query to get private profile users not in employees table at all
  const query = `
    SELECT ID, Name as name, Email as email
    FROM Profilok
    WHERE Type = 'private'
    AND ID NOT IN (
      SELECT DISTINCT Profile_ID
      FROM Employee
    )
  `;

  connection.query(query, (err, results) => {
    if (err) {
      console.error("Hiba az elérhető alkalmazottak lekérdezése során: " + err.stack);
      return res.status(500).json({
        success: false,
        message: "Hiba az elérhető alkalmazottak lekérdezése során",
        error: err.message
      });
    }

    res.status(200).json({
      success: true,
      users: results,
    });

    console.log(`${results.length} elérhető alkalmazott talált`);
  });
});

app.post("/api/createCompany", (req, res) => {
  const { taxnumber, address, mobile, owner, name } = req.body;
  connection.query(
    "INSERT INTO Company (Tax_Number, Address, Mobile, Owner, CompanyName) VALUES (?, ?, ?, ?, ?)",
    [taxnumber, address, mobile, owner, name],
    (err, results) => {
      if (err) {
        console.error("Hiba a cég létrehozása során: " + err.stack);
        res.status(500).send("Hiba a cég létrehozása során");
      } else {
        res.json({
          message: "Cég sikeresen létrehozva",
          companyId: results.insertId,
        });
      }
    },
  );
});

app.post("/api/createDocs", (req, res) => {
  const { title, content, types, creationdate, companyid, profileid } =
    req.body;
  connection.query(
    "INSERT INTO Docs (Document_Title, Document_Content, C_ID, Types, CreationDate, P_ID) VALUES (?, ?, ?, ?, ?, ?)",
    [title, content, companyid, types, creationdate, profileid],
    (err, results) => {
      if (err) {
        console.error("Hiba a dokumentum létrehozása során: " + err.stack);
        res.status(500).send("Hiba a dokumentum létrehozása során");
      } else {
        res.json({
          message: "Dokumentum sikeresen létrehozva",
          docId: results.insertId,
        });
      }
    },
  );
});

app.get("/api/employee", (req, res) => {
  connection.query("SELECT * FROM Employee", (err, results) => {
    if (err) {
      console.error("Hiba az alkalmazottak lekérdezése során: " + err.stack);
      res.status(500).send("Hiba az alkalmazottak lekérdezése során");
    } else {
      res.json({ employees: results });
    }
  });
});

app.get("/api/employee/companyId/:companyId", (req, res) => {
  const companyId = req.params.companyId;
  console.log("Lekérdezett cég ID: ", companyId);

  connection.query(
    "SELECT * FROM Employee WHERE Comp_ID=?",
    [companyId],
    (err, results) => {
      if (err) {
        console.error("Hiba az alkalmazottak lekérdezése során: " + err.stack);
        res.status(500).send("Hiba az alkalmazottak lekérdezése során");
      } else {
        res.json({ employees: results });
      }
    },
  );
});

app.post("/api/employee/cegId/", (req, res) => {
  const { companyId } = req.body;
  console.log("Lekérdezett cég ID: ", companyId);
  connection.query(
    "SELECT * FROM Employee WHERE Comp_ID=?",
    [companyId],
    (err, results) => {
      if (err) {
        console.error("Hiba az alkalmazottak lekérdezése során: " + err.stack);
        res.status(500).send("Hiba az alkalmazottak lekérdezése során");
      } else {
        res.json({ employees: results });
      }
    },
  );
});

app.post("/api/employee/profileId/", (req, res) => {
  const { profileId } = req.body;
  console.log("Lekérdezett profil ID: ", profileId);
  connection.query(
    "SELECT * FROM Employee WHERE Profile_ID=?",
    [profileId],
    (err, results) => {
      if (err) {
        console.error("Hiba az alkalmazottak lekérdezése során: " + err.stack);
        res
          .status(500)
          .send("Hiba az alkalmazottak lekérdezése során" + err.stack);
      } else {
        if (results.length > 0) {
          res.json({ employees: results[0] });
        } else {
          res.json("Az alkalmazott nem található");
        }
      }
    },
  );
});

app.post("/api/employee/modifyrole/", (req, res) => {
  const { userId, newPosition } = req.body;
  console.log(
    "Lekérdezett alkalmazott ID: ",
    userId + "Új pozíció: ",
    newPosition,
  );
  console.log();
  connection.query(
    "UPDATE Employee SET position=? WHERE Profile_ID=?",
    [newPosition, userId],
    (err, results) => {
      if (err) {
        console.error("Hiba a pozíció módosítása során: " + err.stack);
        res.status(500).send("Hiba a pozíció módosítása során");
      } else {
        res.json({ message: "Pozíció sikeresen módosítva" });
      }
    },
  );
});

app.post("/api/addEmployee", (req, res) => {
  const { profileid, companyid, position} = req.body;
  connection.query(
    "INSERT INTO Employee (Profile_ID, Comp_ID, position) VALUES (?, ?, ?)",
    [profileid, companyid, position],
    (err, results) => {
      if (err) {
        console.error("Hiba az alkalmazott hozzáadása során: " + err.stack);
        res.status(500).send("Hiba az alkalmazott hozzáadása során");
      } else {
        res.json({
          message: "Alkalmazott sikeresen hozzáadva a céghez",
          employeeCompanyId: results.insertId,
        });
      }
    },
  );
});

app.post("/api/deleteEmployee", (req, res) => {
  const { employeeid } = req.body;
  connection.query(
    "DELETE FROM Employee WHERE Profile_ID = ?",
    [employeeid],
    (err, results) => {
      if (err) {
        console.error("Hiba a felhasználó törlése során: " + err.stack);
        res.status(500).send("Hiba az alkalmazott törlése során");
      } else {
        res.status(200).json({ message: "Alkalmazott sikeresen törölve" });
      }
    },
  );
});

//getek
app.get("/api/company", (req, res) => {
  connection.query("SELECT * FROM Company", (err, results) => {
    if (err) {
      console.error("Hiba a cégek lekérdezése során: " + err.stack);
      res.status(500).send("Hiba a cégek lekérdezése során");
    } else {
      res.json({ companies: results });
    }
  });
});

app.get("/api/company/id/:id", (req, res) => {
  const companyId = req.params.id;
  console.log("Lekérdezett cég ID: ", companyId);

  connection.query(
    "SELECT * FROM Company WHERE ID=?",
    [companyId],
    (err, results) => {
      if (err) {
        console.error("Hiba a cég lekérdezése során: " + err.stack);
        res.status(500).send("Hiba a cég lekérdezése során");
      } else {
        res.json({ company: results[0] });
      }
    },
  );
});

app.post("/api/company/owner/", (req, res) => {
  const { ownerId } = req.body;
  console.log("Lekérdezett tulajdonos ID: ", ownerId);
  connection.query(
    "SELECT * FROM Company WHERE Owner=?",
    [ownerId],
    (err, results) => {
      if (err) {
        console.error("Hiba a cég lekérdezése során: " + err.stack);
        res.status(500).send("Hiba a cég lekérdezése során");
      } else {
        res.json({ companies: results });
      }
    },
  );
});
//Privat dokuemtum lekeredezese
app.post("/api/docs/private/alkalmazottId", (req, res) => {
  const { profileId } = req.body;
  console.log("Lekérdezett profil ID: ", profileId);

  connection.query(
    "SELECT * FROM Docs WHERE Types='private' AND Profile_ID=?",
    [profileId],
    (err, results) => {
      if (err) {
        console.error("Hiba a dokumentumok lekérdezése során: " + err.stack);
        res.status(500).send("Hiba a dokumentumok lekérdezése során");
      } else {
        res.json({ documents: results });
      }
    },
  );
});
//privat ceges dokumentum lekerdezese
app.post("/api/docs/private/alkalmazottId", (req, res) => {
  const { profileId, docsId } = req.body;
  console.log("Lekérdezett profil ID: ", profileId);

  connection.query(
    "SELECT * FROM Docs WHERE Types='private' AND Profile_ID=? AND Docs_ID=?",
    [profileId, docsId],
    (err, results) => {
      if (err) {
        console.error("Hiba a dokumentumok lekérdezése során: " + err.stack);
        res.status(500).send("Hiba a dokumentumok lekérdezése során");
      } else {
        res.json({ documents: results });
      }
    },
  );
});

app.post("/api/docs/count/cegId", (req, res) => {
  const { companyId } = req.body;
  console.log("Lekérdezett cég ID: ", companyId);

  connection.query(
    "SELECT COUNT(*) as count FROM Docs WHERE C_ID = ?",
    [companyId],
    (err, results) => {
      if (err) {
        console.error("Hiba a dokumentumok lekérdezése során: " + err.stack);
        res.status(500).send("Hiba a dokumentumok lekérdezése során");
      } else {
        res.json({ count: results[0].count });
      }
    },
  );
});

//public dokumentum lekerdezese
app.get("/api/docs/public", (req, res) => {
  const { companyid } = req.body;
  console.log("Lekérdezett cég ID: ", companyid);
  connection.query(
    "SELECT * FROM Docs WHERE Types='public' AND Comp_ID=?",
    [companyid],
    (err, results) => {
      if (err) {
        console.error("Hiba a dokumentumok lekérdezése során: " + err.stack);
        res.status(500).send("Hiba a dokumentumok lekérdezése során");
      } else {
        res.json({ documents: results });
      }
    },
  );
});

//publikus dokumentum id alaojan

app.get("/api/docs/public", (req, res) => {
  const { companyid, docsid } = req.body;
  console.log("Lekérdezett cég ID: ", companyid);
  connection.query(
    "SELECT * FROM Docs WHERE Types='public' AND Comp_ID=? AND Docs_ID=?",
    [companyid, docsid],
    (err, results) => {
      if (err) {
        console.error("Hiba a dokumentumok lekérdezése során: " + err.stack);
        res.status(500).send("Hiba a dokumentumok lekérdezése során");
      } else {
        res.json({ documents: results });
      }
    },
  );
});

app.listen(6969, () => {
  console.log("Szerver elindult a http://localhost:6969/api -as linken");
});

export default connection;
