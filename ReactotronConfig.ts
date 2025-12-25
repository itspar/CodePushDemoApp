import Reactotron from 'reactotron-react-native';
import reactotronApisauce from 'reactotron-apisauce';

const reactotron = Reactotron.configure({
  name: 'CodePushDemoApp',
})
  .useReactNative({
    networking: {
      // optionally, you can turn it off with false.
      ignoreUrls: /symbolicate/,
    },
    errors: { veto: () => false },
    editor: false,
    overlay: false,
  })
  .use(reactotronApisauce())
  .connect();

// Clear Reactotron on every app load
if (reactotron.clear) {
  reactotron.clear();
}

console.tron = reactotron;

export default reactotron;
