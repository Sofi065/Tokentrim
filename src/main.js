// Composition root: create model + views, hand them to the controller.
import { WorkloadStore } from "./models/workloadStore.js";
import { FormView } from "./views/formView.js";
import { ResultsView } from "./views/resultsView.js";
import { renderMethod } from "./views/methodView.js";
import { AppController } from "./controllers/appController.js";

const $ = id => document.getElementById(id);
renderMethod($("method-root"));
new AppController({
  store: new WorkloadStore(),
  formView: new FormView($("form-root")),
  resultsView: new ResultsView($("results-root")),
}).start();
